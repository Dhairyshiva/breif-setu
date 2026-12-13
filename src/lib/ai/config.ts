import { AIError } from './errors';

export type AIProviderName = 'google' | 'anthropic' | 'gateway';

export interface AIConfig {
  provider: AIProviderName;
  modelId: string;
  timeoutMs: number;
  maxRetries: number;
}

const DEFAULT_MODELS: Record<AIProviderName, string> = {
  google: 'gemini-2.5-flash',
  anthropic: 'claude-sonnet-4-20250514',
  gateway: 'google/gemini-2.5-flash',
};

function assertServerOnly(): void {
  if (typeof window !== 'undefined') {
    throw new AIError('CONFIG_ERROR', 'AI module must only be executed on the server.', {
      retryable: false,
    });
  }
}

function detectProvider(): AIProviderName {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (configured === 'google' || configured === 'anthropic' || configured === 'gateway') {
    return configured;
  }

  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return 'google';
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.AI_GATEWAY_API_KEY) return 'gateway';

  throw new AIError(
    'CONFIG_ERROR',
    'No AI provider credentials found. Configure GOOGLE_GENERATIVE_AI_API_KEY, ANTHROPIC_API_KEY, or AI_GATEWAY_API_KEY on the server.',
    { retryable: false }
  );
}

function parseBoundedInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

/**
 * Loads and validates server-side AI configuration from environment variables.
 */
export function getAIConfig(): AIConfig {
  assertServerOnly();

  const provider = detectProvider();
  const modelId = process.env.AI_MODEL?.trim() || DEFAULT_MODELS[provider];

  if (provider === 'google' && !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new AIError('CONFIG_ERROR', 'GOOGLE_GENERATIVE_AI_API_KEY is not configured.', {
      retryable: false,
    });
  }
  if (provider === 'anthropic' && !process.env.ANTHROPIC_API_KEY) {
    throw new AIError('CONFIG_ERROR', 'ANTHROPIC_API_KEY is not configured.', {
      retryable: false,
    });
  }

  return {
    provider,
    modelId,
    timeoutMs: parseBoundedInt(process.env.AI_TIMEOUT_MS, 25000, 3000, 120000),
    maxRetries: parseBoundedInt(process.env.AI_MAX_RETRIES, 2, 0, 5),
  };
}