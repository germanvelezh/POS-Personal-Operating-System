export type EntityKey =
  | 'clients'
  | 'contacts'
  | 'ideas'
  | 'needs'
  | 'research'
  | 'validations'
  | 'opportunities'
  | 'proposals'
  | 'contracts'
  | 'projects'
  | 'milestones'
  | 'tasks'
  | 'invoices'
  | 'payments'
  | 'results'
  | 'learnings'
  | 'trainings';

export type EntityRecord = Record<string, string | number | boolean | null | undefined>;

export type EntityListResponse = {
  entity: EntityKey;
  records: EntityRecord[];
};

export type EntityItemResponse = {
  entity: EntityKey;
  record: EntityRecord;
};

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const statusText = [response.status, response.statusText].filter(Boolean).join(' ');
    const message =
      payload && typeof payload === 'object' && 'message' in payload
        ? String(payload.message)
        : `No se pudo completar la operación. HTTP ${statusText}`;

    throw new Error(message);
  }

  return payload as T;
}

export async function fetchEntityRecords(
  entity: EntityKey,
  options: { search?: string } = {}
): Promise<EntityRecord[]> {
  const params = new URLSearchParams();
  if (options.search?.trim()) params.set('search', options.search.trim());
  const suffix = params.size > 0 ? `?${params.toString()}` : '';
  const response = await fetch(`/api/${entity}${suffix}`, {
    credentials: 'include'
  });
  const payload = await parseJsonResponse<EntityListResponse>(response);

  return payload.records;
}

export async function createEntityRecord(entity: EntityKey, record: EntityRecord) {
  const response = await fetch(`/api/${entity}`, {
    body: JSON.stringify(record),
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    method: 'POST'
  });
  const payload = await parseJsonResponse<EntityItemResponse>(response);

  return payload.record;
}

export async function updateEntityRecord(
  entity: EntityKey,
  id: string,
  record: EntityRecord
) {
  const response = await fetch(`/api/${entity}/${id}`, {
    body: JSON.stringify(record),
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    },
    method: 'PUT'
  });
  const payload = await parseJsonResponse<EntityItemResponse>(response);

  return payload.record;
}

export async function deleteEntityRecord(entity: EntityKey, id: string) {
  const response = await fetch(`/api/${entity}/${id}`, {
    credentials: 'include',
    method: 'DELETE'
  });
  const payload = await parseJsonResponse<EntityItemResponse>(response);

  return payload.record;
}
