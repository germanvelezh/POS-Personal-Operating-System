import { describe, expect, it } from 'vitest';

import {
  createGoogleSheetsGateway,
  type GoogleSheetsApi
} from '../repositories/googleSheetsGateway.js';

type BatchGetParams = { ranges: string[]; spreadsheetId: string };

function createFakeSheets(overrides: {
  batchGet?: (params: BatchGetParams) => Promise<{
    data: { valueRanges?: Array<{ values?: string[][] | null }> };
  }>;
}): GoogleSheetsApi {
  const notImplemented = async () => {
    throw new Error('not implemented in fake');
  };

  return {
    spreadsheets: {
      values: {
        append: notImplemented,
        batchGet: overrides.batchGet ?? notImplemented,
        get: notImplemented,
        update: notImplemented
      }
    }
  } as unknown as GoogleSheetsApi;
}

describe('google sheets gateway batch reads', () => {
  it('reads multiple sheets in a single batchGet request', async () => {
    const calls: BatchGetParams[] = [];
    const sheets = createFakeSheets({
      batchGet: async (params) => {
        calls.push(params);

        return {
          data: {
            valueRanges: [{ values: [['c1'], ['c2']] }, { values: [['t1']] }]
          }
        };
      }
    });
    const gateway = createGoogleSheetsGateway(sheets, 'SHEET_ID');

    const result = await gateway.listRowsBatch!(['Clientes', 'Tareas']);

    expect(calls).toHaveLength(1);

    const [firstCall] = calls;
    expect(firstCall?.spreadsheetId).toBe('SHEET_ID');
    expect(firstCall?.ranges).toEqual(["'Clientes'!A2:ZZ", "'Tareas'!A2:ZZ"]);
    expect(result.get('Clientes')).toEqual([
      { rowNumber: 2, values: ['c1'] },
      { rowNumber: 3, values: ['c2'] }
    ]);
    expect(result.get('Tareas')).toEqual([{ rowNumber: 2, values: ['t1'] }]);
  });

  it('maps a sheet with no values to an empty array', async () => {
    const sheets = createFakeSheets({
      batchGet: async () => ({
        data: { valueRanges: [{ values: null }] }
      })
    });
    const gateway = createGoogleSheetsGateway(sheets, 'SHEET_ID');

    const result = await gateway.listRowsBatch!(['Clientes']);

    expect(result.get('Clientes')).toEqual([]);
  });

  it('retries a rate-limited batchGet using the injected retry options', async () => {
    let attempts = 0;
    const sheets = createFakeSheets({
      batchGet: async () => {
        attempts += 1;

        if (attempts < 2) {
          const error = new Error('quota') as Error & { code: number };
          error.code = 429;

          throw error;
        }

        return { data: { valueRanges: [{ values: [['c1']] }] } };
      }
    });
    const gateway = createGoogleSheetsGateway(sheets, 'SHEET_ID', {
      retry: { retries: 3, sleep: async () => {} }
    });

    const result = await gateway.listRowsBatch!(['Clientes']);

    expect(attempts).toBe(2);
    expect(result.get('Clientes')).toEqual([{ rowNumber: 2, values: ['c1'] }]);
  });
});
