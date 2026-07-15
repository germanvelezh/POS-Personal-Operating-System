import { Clock3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { fetchActivity, type ActivityRecord } from '../../services/activity';

function readableTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}

export function ActivityTimeline({ parentId }: { parentId: string }) {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchActivity(parentId)
      .then((items) => {
        if (!cancelled) setRecords(items);
      })
      .catch(() => {
        if (!cancelled) setRecords([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [parentId]);

  const recent = useMemo(
    () => [...records].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 8),
    [records]
  );

  return (
    <section className="activity-timeline">
      <div className="activity-timeline-header">
        <div>
          <h3>Actividad</h3>
          <p>Cambios recientes de este registro.</p>
        </div>
        <Clock3 aria-hidden="true" size={17} />
      </div>
      {loading ? <p role="status">Cargando actividad…</p> : null}
      {!loading && recent.length === 0 ? <p>Aún no hay actividad registrada.</p> : null}
      {recent.length > 0 ? (
        <ol>
          {recent.map((item) => (
            <li key={item.log_id}>
              <span aria-hidden="true" />
              <div>
                <strong>{item.descripcion || item.accion}</strong>
                <small>{readableTimestamp(item.fecha)} · {item.usuario}</small>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
