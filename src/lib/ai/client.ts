import { generateText, Output, type LanguageModel } from 'ai';
import { google } from '@ai-sdk/google';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';
import { getAIConfig, type AIConfig } from './config';
import { AIError } from './errors';

export interface StructuredGenerationParams<TSchema extends z.ZodTypeAny> {
  schema: TSchema;
  system: string;
  prompt: string;
  temperature?: number;
  maxRetries?: number;
  /** Optional dependency-injection hook for unit tests without live API calls. */
  _execute?: (params: {
    model: LanguageModel;
    schema: TSchema;
    system: string;
    prompt: string;
    temperature: number;
    signal: AbortSignal;
  }) => Promise<unknown>;
}

function resolveModel(config: AIConfig): LanguageModel {
  switch (config.provider) {
    case 'google':
      return google(config.modelId);
    case 'anthropic':
      return anthropic(config.modelId);
    case 'gateway':
      return config.modelId as unknown as LanguageModel;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isNonRetryable(err: unknown): boolean {
  if (err instanceof AIError && !err.retryable) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return msg.includes('401') || msg.includes('403') || msg.includes('invalid api key');
}

/**
 * Generates and Zod-validates a structured JSON object from the configured LLM
 * with bounded retries and timeout protection.
 */
export async function generateStructuredObject<TSchema extends z.ZodTypeAny>(
  params: StructuredGenerationParams<TSchema>
): Promise<z.infer<TSchema>> {
  const config = getAIConfig();
  const model = resolveModel(config);
  const maxRetries = params.maxRetries ?? config.maxRetries;
  const temperature = params.temperature ?? 0.1;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const signal = AbortSignal.timeout(config.timeoutMs);

      const rawOutput = params._execute
        ? await params._execute({
            model,
            schema: params.schema,
            system: params.system,
            prompt: params.prompt,
            temperature,
            signal,
          })
        : (
            await generateText({
              model,
              output: Output.object({ schema: params.schema }),
              system: params.system,
              prompt: params.prompt,
              temperature,
              abortSignal: signal,
              maxRetries: 0,
            })
          ).output;

      const parsed = params.schema.safeParse(rawOutput);
      if (!parsed.success) {
        throw new AIError(
          'AI_VALIDATION_FAILED',
          `Model output failed schema validation: ${parsed.error.issues[0]?.message ?? 'invalid structure'}`,
          { cause: parsed.error }
        );
      }

      return parsed.data;
    } catch (err) {
      lastError = err;
      if (attempt >= maxRetries || isNonRetryable(err)) {
        break;
      }
      const backoffMs = Math.min(2000, 300 * 2 ** attempt);
      await sleep(backoffMs);
    }
  }

  if (lastError instanceof AIError) {
    throw lastError;
  }

  const message = lastError instanceof Error ? lastError.message : 'Unknown AI provider failure';
  const lower = message.toLowerCase();

  if (lower.includes('timeout') || lower.includes('aborted')) {
    throw new AIError('TIMEOUT', 'AI request timed out after retries.', { cause: lastError });
  }
  if (lower.includes('429') || lower.includes('rate limit')) {
    throw new AIError('RATE_LIMITED', 'AI provider rate limit exceeded.', { cause: lastError });
  }

  throw new AIError('PROVIDER_UNAVAILABLE', 'Failed to obtain a valid response from AI provider.', {
    cause: lastError,
  });
}

/**
 * Safely parses and Zod-validates an incoming JSON HTTP request body.
 */
export async function parseJsonRequest<T>(req: Request, schema: z.ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch (err) {
    throw new AIError('INVALID_INPUT', 'Request body must be valid JSON.', {
      statusCode: 400,
      retryable: false,
      cause: err,
    });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path?.length ? `${issue.path.join('.')}: ` : '';
    throw new AIError('INVALID_INPUT', `Invalid request payload (${path}${issue?.message ?? 'validation failed'}).`, {
      statusCode: 400,
      retryable: false,
      cause: parsed.error,
    });
  }

  return parsed.data;
}