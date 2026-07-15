export type ActionRecord = {
  accion_id: string;
  entidad_id: string;
  entidad_tipo: string;
  estado: 'pendiente' | 'completada' | 'cancelada';
  fecha: string;
  hora: string;
  notas: string;
  prioridad: 'baja' | 'media' | 'alta' | 'critica';
  recordatorio: string;
  recurrencia: 'ninguna' | 'diaria' | 'semanal' | 'mensual' | 'anual';
  titulo: string;
};

type ActionListResponse = {
  records: ActionRecord[];
};

type ActionItemResponse = {
  record: ActionRecord;
};

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'message' in payload
        ? String(payload.message)
        : 'No se pudo completar la operación con la acción.';

    throw new Error(message);
  }

  return payload as T;
}

export async function fetchActions(parentType: string, parentId: string) {
  const params = new URLSearchParams({ parentId, parentType });
  const response = await fetch(`/api/actions?${params.toString()}`, {
    credentials: 'include'
  });
  const payload = await parseJsonResponse<ActionListResponse>(response);

  return payload.records;
}

export async function createAction(record: Partial<ActionRecord>) {
  const response = await fetch('/api/actions', {
    body: JSON.stringify(record),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method: 'POST'
  });
  const payload = await parseJsonResponse<ActionItemResponse>(response);

  return payload.record;
}

export async function updateAction(id: string, patch: Partial<ActionRecord>) {
  const response = await fetch(`/api/actions/${encodeURIComponent(id)}`, {
    body: JSON.stringify(patch),
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    method: 'PUT'
  });
  const payload = await parseJsonResponse<ActionItemResponse>(response);

  return payload.record;
}

export async function deleteAction(id: string) {
  const response = await fetch(`/api/actions/${encodeURIComponent(id)}`, {
    credentials: 'include',
    method: 'DELETE'
  });
  const payload = await parseJsonResponse<ActionItemResponse>(response);

  return payload.record;
}
