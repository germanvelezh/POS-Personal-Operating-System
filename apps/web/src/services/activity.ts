export type ActivityRecord = {
  log_id: string;
  fecha: string;
  usuario: string;
  accion: string;
  entidad_tipo: string;
  entidad_id: string;
  descripcion: string;
  resultado: 'success' | 'error' | '';
};

type ActivityResponse = {
  records: ActivityRecord[];
};

export async function fetchActivity(parentId: string): Promise<ActivityRecord[]> {
  const params = new URLSearchParams({ parentId });
  const response = await fetch(`/api/activity?${params.toString()}`, {
    credentials: 'include'
  });
  const payload = (await response.json().catch(() => null)) as ActivityResponse | null;

  if (!response.ok || !payload) {
    throw new Error('No se pudo cargar la actividad.');
  }

  return payload.records;
}
