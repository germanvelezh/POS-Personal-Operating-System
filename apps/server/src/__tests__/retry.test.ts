import { describe, expect, it } from 'vitest';

import { withRetry } from '../repositories/retry.js';

const noSleep = async () => {};

function rateLimitError() {
  const error = new Error('rate limit') as Error & { code: number };
  error.code = 429;

  return error;
}

describe('withRetry', () => {
  it('retries on a 429 error and eventually succeeds', async () => {
    let attempts = 0;
    const operation = async () => {
      attempts += 1;

      if (attempts < 3) {
        throw rateLimitError();
      }

      return 'ok';
    };

    const result = await withRetry(operation, { retries: 3, sleep: noSleep });

    expect(result).toBe('ok');
    expect(attempts).toBe(3);
  });

  it('retries on a transient 503 error', async () => {
    let attempts = 0;
    const operation = async () => {
      attempts += 1;

      if (attempts < 2) {
        const error = new Error('backend error') as Error & { code: number };
        error.code = 503;

        throw error;
      }

      return 'ok';
    };

    const result = await withRetry(operation, { retries: 3, sleep: noSleep });

    expect(result).toBe('ok');
    expect(attempts).toBe(2);
  });

  it('detects the status from a googleapis-style response object', async () => {
    let attempts = 0;
    const operation = async () => {
      attempts += 1;

      if (attempts < 2) {
        const error = new Error('quota') as Error & { response: { status: number } };
        error.response = { status: 429 };

        throw error;
      }

      return 'ok';
    };

    const result = await withRetry(operation, { retries: 3, sleep: noSleep });

    expect(result).toBe('ok');
    expect(attempts).toBe(2);
  });

  it('does not retry on a non-retryable error', async () => {
    let attempts = 0;
    const operation = async () => {
      attempts += 1;
      const error = new Error('bad request') as Error & { code: number };
      error.code = 400;

      throw error;
    };

    await expect(withRetry(operation, { retries: 3, sleep: noSleep })).rejects.toThrow(
      'bad request'
    );
    expect(attempts).toBe(1);
  });

  it('gives up after exhausting retries on a persistent 429', async () => {
    let attempts = 0;
    const operation = async () => {
      attempts += 1;

      throw rateLimitError();
    };

    await expect(withRetry(operation, { retries: 2, sleep: noSleep })).rejects.toThrow(
      'rate limit'
    );
    expect(attempts).toBe(3);
  });
});
