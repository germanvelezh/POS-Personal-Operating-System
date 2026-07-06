export type RetryOptions = {
  baseDelayMs?: number;
  retries?: number;
  sleep?: (ms: number) => Promise<void>;
};

const RETRYABLE_STATUS = new Set([429, 500, 503]);

function statusOf(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  const candidate = error as {
    code?: unknown;
    response?: { status?: unknown };
    status?: unknown;
  };
  const raw = candidate.code ?? candidate.status ?? candidate.response?.status;
  const value = typeof raw === 'string' ? Number(raw) : raw;

  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function isRetryableSheetsError(error: unknown): boolean {
  const status = statusOf(error);

  return status !== undefined && RETRYABLE_STATUS.has(status);
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

/**
 * Runs an operation, retrying transient Google Sheets failures (429 rate limit,
 * 5xx) with exponential backoff. Non-retryable errors propagate immediately.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const retries = options.retries ?? 3;
  const baseDelayMs = options.baseDelayMs ?? 300;
  const sleep = options.sleep ?? defaultSleep;

  let attempt = 0;

  for (;;) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= retries || !isRetryableSheetsError(error)) {
        throw error;
      }

      await sleep(baseDelayMs * 2 ** attempt);
      attempt += 1;
    }
  }
}
