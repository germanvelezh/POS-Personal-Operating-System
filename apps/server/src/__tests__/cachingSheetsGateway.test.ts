import { describe, expect, it } from 'vitest';

import { createCachingSheetsGateway } from '../repositories/cachingSheetsGateway.js';
import type { SheetRow, SheetsTableGateway } from '../repositories/sheetsRepository.js';

class CountingGateway implements SheetsTableGateway {
  listRowsCalls = 0;
  batchCalls: string[][] = [];
  appends: Array<{ sheetName: string; values: string[] }> = [];
  updates: Array<{ rowNumber: number; sheetName: string; values: string[] }> = [];
  data = new Map<string, SheetRow[]>();

  async listRows(sheetName: string) {
    this.listRowsCalls += 1;

    return this.data.get(sheetName) ?? [];
  }

  async listRowsBatch(sheetNames: string[]) {
    this.batchCalls.push([...sheetNames]);

    const result = new Map<string, SheetRow[]>();

    for (const name of sheetNames) {
      result.set(name, this.data.get(name) ?? []);
    }

    return result;
  }

  async appendRow(sheetName: string, values: string[]) {
    this.appends.push({ sheetName, values });
  }

  async updateRow(sheetName: string, rowNumber: number, values: string[]) {
    this.updates.push({ rowNumber, sheetName, values });
  }

  reads() {
    return this.listRowsCalls + this.batchCalls.length;
  }
}

describe('caching sheets gateway', () => {
  it('serves a repeated read from cache without hitting the inner gateway again', async () => {
    const inner = new CountingGateway();
    inner.data.set('Tareas', [{ rowNumber: 2, values: ['t1'] }]);
    let currentMs = 1000;
    const gateway = createCachingSheetsGateway(inner, {
      now: () => currentMs,
      ttlMs: 5000
    });

    const first = await gateway.listRows('Tareas');
    const second = await gateway.listRows('Tareas');

    expect(second).toEqual(first);
    expect(inner.reads()).toBe(1);
  });

  it('re-reads once the cached entry has expired', async () => {
    const inner = new CountingGateway();
    inner.data.set('Tareas', [{ rowNumber: 2, values: ['t1'] }]);
    let currentMs = 1000;
    const gateway = createCachingSheetsGateway(inner, {
      now: () => currentMs,
      ttlMs: 5000
    });

    await gateway.listRows('Tareas');
    currentMs += 5001;
    await gateway.listRows('Tareas');

    expect(inner.reads()).toBe(2);
  });

  it('invalidates a sheet cache after appending a row', async () => {
    const inner = new CountingGateway();
    const gateway = createCachingSheetsGateway(inner, {
      now: () => 1000,
      ttlMs: 5000
    });

    await gateway.listRows('Tareas');
    await gateway.appendRow('Tareas', ['nueva']);
    await gateway.listRows('Tareas');

    expect(inner.reads()).toBe(2);
  });

  it('invalidates a sheet cache after updating a row', async () => {
    const inner = new CountingGateway();
    const gateway = createCachingSheetsGateway(inner, {
      now: () => 1000,
      ttlMs: 5000
    });

    await gateway.listRows('Tareas');
    await gateway.updateRow('Tareas', 2, ['editada']);
    await gateway.listRows('Tareas');

    expect(inner.reads()).toBe(2);
  });

  it('only invalidates the mutated sheet, not others', async () => {
    const inner = new CountingGateway();
    const gateway = createCachingSheetsGateway(inner, {
      now: () => 1000,
      ttlMs: 5000
    });

    await gateway.listRows('Tareas');
    await gateway.listRows('Clientes');
    await gateway.appendRow('Tareas', ['nueva']);
    await gateway.listRows('Tareas');
    await gateway.listRows('Clientes');

    expect(inner.reads()).toBe(3);
  });

  it('coalesces concurrent cache-miss reads into a single batch request', async () => {
    const inner = new CountingGateway();
    inner.data.set('Clientes', [{ rowNumber: 2, values: ['c1'] }]);
    inner.data.set('Tareas', [{ rowNumber: 2, values: ['t1'] }]);
    inner.data.set('Proyectos', [{ rowNumber: 2, values: ['p1'] }]);
    const gateway = createCachingSheetsGateway(inner, {
      now: () => 1000,
      ttlMs: 5000
    });

    const [clientes, tareas, proyectos] = await Promise.all([
      gateway.listRows('Clientes'),
      gateway.listRows('Tareas'),
      gateway.listRows('Proyectos')
    ]);

    expect(clientes).toEqual([{ rowNumber: 2, values: ['c1'] }]);
    expect(tareas).toEqual([{ rowNumber: 2, values: ['t1'] }]);
    expect(proyectos).toEqual([{ rowNumber: 2, values: ['p1'] }]);
    expect(inner.batchCalls).toEqual([['Clientes', 'Tareas', 'Proyectos']]);
    expect(inner.listRowsCalls).toBe(0);
  });

  it('caches batched results so a second round needs no reads', async () => {
    const inner = new CountingGateway();
    inner.data.set('Clientes', [{ rowNumber: 2, values: ['c1'] }]);
    inner.data.set('Tareas', [{ rowNumber: 2, values: ['t1'] }]);
    const gateway = createCachingSheetsGateway(inner, {
      now: () => 1000,
      ttlMs: 5000
    });

    await Promise.all([gateway.listRows('Clientes'), gateway.listRows('Tareas')]);
    await Promise.all([gateway.listRows('Clientes'), gateway.listRows('Tareas')]);

    expect(inner.reads()).toBe(1);
  });

  it('does not duplicate a batch entry for concurrent reads of the same sheet', async () => {
    const inner = new CountingGateway();
    inner.data.set('Tareas', [{ rowNumber: 2, values: ['t1'] }]);
    const gateway = createCachingSheetsGateway(inner, {
      now: () => 1000,
      ttlMs: 5000
    });

    await Promise.all([gateway.listRows('Tareas'), gateway.listRows('Tareas')]);

    expect(inner.batchCalls).toEqual([['Tareas']]);
  });
});
