export type AIErrorCode =
  | 'INVALID_INPUT'
  | 'CONFIG_ERROR'
  | 'AI_VALIDATION_FAILED'
  | 'PROVIDER_UNAVAILABLE'
  | 'RATE_LIMITED'
  | 'TIMEOUT';

export interface AIErrorPayload {
  error: {
    code: AIErrorCode;
    message: string;
    retryable: boolean;
  };
}

/**
 * Normalized server-side AI error that strips provider internals and API keys.
 */
export class AIError extends Error {
  public readonly code: AIErrorCode;
  public readonly statusCode: number;
  public readonly retryable: boolean;

  constructor(
    code: AIErrorCode,
    message: string,
    options?: { statusCode?: number; retryable?: boolean; cause?: unknown }
  ) {
    super(message, options?.cause ? { cause: options.cause } : undefined);
    this.name = 'AIError';
    this.code = code;
    this.statusCode = options?.statusCode ?? defaultStatusForCode(code);
    this.retryable = options?.retryable ?? isRetryableCode(code);
  }
}

function defaultStatusForCode(code: AIErrorCode): number {
  switch (code) {
    case 'INVALID_INPUT':
      return 400;
    case 'RATE_LIMITED':
      return 429;
    case 'TIMEOUT':
      return 504;
    case 'AI_VALIDATION_FAILED':
    case 'PROVIDER_UNAVAILABLE':
    case 'CONFIG_ERROR':
    default:
      return 502;
  }
}

function isRetryableCode(code: AIErrorCode): boolean {
  return (
    code === 'RATE_LIMITED' ||
    code === 'TIMEOUT' ||
    code === 'PROVIDER_UNAVAILABLE' ||
    code === 'AI_VALIDATION_FAILED'
  );
}

/**
 * Maps unknown errors from AI SDK / network calls into a safe HTTP error response.
 */
export function toErrorResponse(err: unknown): {
  status: number;
  body: AIErrorPayload;
} {
  if (err instanceof AIError) {
    return {
      status: err.statusCode,
      body: {
        error: {
          code: err.code,
          message: err.message,
          retryable: err.retryable,
        },
      },
    };
  }

  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('429') || lower.includes('rate limit') || lower.includes('quota')) {
    return {
      status: 429,
      body: {
        error: {
          code: 'RATE_LIMITED',
          message: 'AI provider rate limit reached. Please retry shortly.',
          retryable: true,
        },
      },
    };
  }

  if (lower.includes('timeout') || lower.includes('aborted')) {
    return {
      status: 504,
      body: {
        error: {
          code: 'TIMEOUT',
          message: 'AI request timed out. Please retry.',
          retryable: true,
        },
      },
    };
  }

  return {
    status: 502,
    body: {
      error: {
        code: 'PROVIDER_UNAVAILABLE',
        message: 'AI service encountered an unexpected error.',
        retryable: true,
      },
    },
  };
}