import { getSheetDefinition } from '../setup/sheetDefinitions.js';
import { withRetry, type RetryOptions } from './retry.js';
import type { SheetRow, SheetsTableGateway } from './sheetsRepository.js';

type GoogleSheetsValuesApi = {
  append: (params: {
    insertDataOption: 'INSERT_ROWS';
    range: string;
    requestBody: { values: string[][] };
    spreadsheetId: string;
    valueInputOption: 'USER_ENTERED';
  }) => Promise<unknown>;
  batchGet: (params: {
    ranges: string[];
    spreadsheetId: string;
  }) => Promise<{ data: { valueRanges?: Array<{ values?: string[][] | null }> | null } }>;
  get: (params: {
    range: string;
    spreadsheetId: string;
  }) => Promise<{ data: { values?: string[][] | null } }>;
  update: (params: {
    range: string;
    requestBody: { values: string[][] };
    spreadsheetId: string;
    valueInputOption: 'USER_ENTERED';
  }) => Promise<unknown>;
};

export type GoogleSheetsApi = {
  spreadsheets: {
    values: GoogleSheetsValuesApi;
  };
};

function quoteSheetName(sheetName: string) {
  return `'${sheetName.replace(/'/g, "''")}'`;
}

function columnLetter(columnNumber: number) {
  let value = columnNumber;
  let letters = '';

  while (value > 0) {
    const remainder = (value - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    value = Math.floor((value - 1) / 26);
  }

  return letters;
}

function getColumnCount(sheetName: string) {
  const definition = getSheetDefinition(sheetName);

  if (!definition) {
    throw new Error(`Missing sheet definition for ${sheetName}.`);
  }

  return definition.headers.length;
}

function toSheetRows(values: string[][] | null | undefined): SheetRow[] {
  return (values ?? []).map((rowValues, index) => ({
    rowNumber: index + 2,
    values: rowValues
  }));
}

function dataRange(sheetName: string) {
  return `${quoteSheetName(sheetName)}!A2:ZZ`;
}

export type GoogleSheetsGatewayOptions = {
  retry?: RetryOptions;
};

export function createGoogleSheetsGateway(
  sheets: GoogleSheetsApi,
  spreadsheetId: string,
  options: GoogleSheetsGatewayOptions = {}
): SheetsTableGateway {
  const run = <T>(operation: () => Promise<T>) => withRetry(operation, options.retry);

  return {
    async appendRow(sheetName, values) {
      await run(() =>
        sheets.spreadsheets.values.append({
          insertDataOption: 'INSERT_ROWS',
          range: quoteSheetName(sheetName),
          requestBody: {
            values: [values]
          },
          spreadsheetId,
          valueInputOption: 'USER_ENTERED'
        })
      );
    },

    async listRows(sheetName) {
      const { data } = await run(() =>
        sheets.spreadsheets.values.get({
          range: dataRange(sheetName),
          spreadsheetId
        })
      );

      return toSheetRows(data.values);
    },

    async listRowsBatch(sheetNames) {
      const { data } = await run(() =>
        sheets.spreadsheets.values.batchGet({
          ranges: sheetNames.map(dataRange),
          spreadsheetId
        })
      );
      const valueRanges = data.valueRanges ?? [];
      const rowsBySheet = new Map<string, SheetRow[]>();

      sheetNames.forEach((sheetName, index) => {
        rowsBySheet.set(sheetName, toSheetRows(valueRanges[index]?.values));
      });

      return rowsBySheet;
    },

    async updateRow(sheetName, rowNumber, values) {
      const lastColumn = columnLetter(getColumnCount(sheetName));

      await run(() =>
        sheets.spreadsheets.values.update({
          range: `${quoteSheetName(sheetName)}!A${rowNumber}:${lastColumn}${rowNumber}`,
          requestBody: {
            values: [values]
          },
          spreadsheetId,
          valueInputOption: 'USER_ENTERED'
        })
      );
    }
  };
}
