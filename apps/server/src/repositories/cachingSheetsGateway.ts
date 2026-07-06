import type { SheetRow, SheetsTableGateway } from './sheetsRepository.js';

export type CachingGatewayOptions = {
  now?: () => number;
  ttlMs?: number;
};

type CacheEntry = {
  expiresAt: number;
  rows: SheetRow[];
};

type PendingBatch = {
  promise: Promise<Map<string, SheetRow[]>>;
  sheets: string[];
};

/**
 * Wraps a SheetsTableGateway with a short-lived in-memory cache and request
 * coalescing. Concurrent cache-miss reads (e.g. the dashboard's Promise.all of
 * several `.list()` calls) are collapsed into a single `listRowsBatch` request,
 * which Google Sheets counts as one read regardless of range count. Mutations
 * invalidate only the affected sheet.
 */
export function createCachingSheetsGateway(
  inner: SheetsTableGateway,
  options: CachingGatewayOptions = {}
): SheetsTableGateway {
  const ttlMs = options.ttlMs ?? 10_000;
  const now = options.now ?? (() => Date.now());
  const cache = new Map<string, CacheEntry>();
  const inFlight = new Map<string, Promise<SheetRow[]>>();
  let pending: PendingBatch | null = null;

  async function loadBatch(sheetNames: string[]) {
    if (inner.listRowsBatch) {
      return inner.listRowsBatch(sheetNames);
    }

    const rowsBySheet = new Map<string, SheetRow[]>();

    await Promise.all(
      sheetNames.map(async (sheetName) => {
        rowsBySheet.set(sheetName, await inner.listRows(sheetName));
      })
    );

    return rowsBySheet;
  }

  function scheduleBatch(): PendingBatch {
    if (pending) {
      return pending;
    }

    const sheets: string[] = [];
    const promise = new Promise<Map<string, SheetRow[]>>((resolve, reject) => {
      queueMicrotask(() => {
        pending = null;
        loadBatch(sheets).then(resolve, reject);
      });
    });

    pending = { promise, sheets };

    return pending;
  }

  return {
    async listRows(sheetName) {
      const cached = cache.get(sheetName);

      if (cached && now() < cached.expiresAt) {
        return cached.rows;
      }

      const existing = inFlight.get(sheetName);

      if (existing) {
        return existing;
      }

      const batch = scheduleBatch();

      if (!batch.sheets.includes(sheetName)) {
        batch.sheets.push(sheetName);
      }

      const tracked = batch.promise
        .then((rowsBySheet) => {
          const rows = rowsBySheet.get(sheetName) ?? [];
          cache.set(sheetName, { expiresAt: now() + ttlMs, rows });

          return rows;
        })
        .finally(() => {
          if (inFlight.get(sheetName) === tracked) {
            inFlight.delete(sheetName);
          }
        });

      inFlight.set(sheetName, tracked);

      return tracked;
    },

    async appendRow(sheetName, values) {
      await inner.appendRow(sheetName, values);
      cache.delete(sheetName);
    },

    async updateRow(sheetName, rowNumber, values) {
      await inner.updateRow(sheetName, rowNumber, values);
      cache.delete(sheetName);
    }
  };
}
