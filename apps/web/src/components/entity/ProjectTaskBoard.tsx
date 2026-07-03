import { ArrowUpRight, SquareKanban } from 'lucide-react';

import { entityRecordId, getStatusTone, humanize, recordTitle } from '../../entities/meta';
import type { EntityKey, EntityRecord } from '../../services/entities';
import { Badge } from '../ui/Badge';
import type { ConnectionGroup } from './connections';

const taskBoardColumns = [
  { label: 'Backlog', value: 'backlog' },
  { label: 'Pendiente', value: 'pendiente' },
  { label: 'En progreso', value: 'en_progreso' },
  { label: 'Bloqueada', value: 'bloqueada' },
  { label: 'En revisión', value: 'en_revision' },
  { label: 'Terminada', value: 'terminada' }
];

export function ProjectTaskBoard({
  group,
  onOpenRecord
}: {
  group: ConnectionGroup;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
}) {
  return (
    <section className="connection-section">
      <div className="connection-section-header">
        <div className="connection-section-title">
          <span className="connection-section-icon">
            <SquareKanban aria-hidden="true" size={16} />
          </span>
          <div>
            <h3>Tablero de tareas</h3>
            <p>Gestión operativa por estado, prioridad y vencimiento.</p>
          </div>
        </div>
        <Badge tone="neutral">{group.records.length}</Badge>
      </div>

      <div className="project-task-board">
        {taskBoardColumns.map((column) => {
          const tasks = group.records.filter((task) => task.estado === column.value);

          return (
            <section className="task-board-column" key={column.value}>
              <div className="task-board-column-header">
                <h4>{column.label}</h4>
                <span>{tasks.length}</span>
              </div>

              {tasks.length === 0 ? (
                <div className="task-board-empty">Sin tareas</div>
              ) : (
                tasks.map((task) => (
                  <article className="task-board-card" key={entityRecordId(task, 'tasks')}>
                    <div className="task-board-card-top">
                      <Badge tone={getStatusTone(task.prioridad)}>{humanize(task.prioridad)}</Badge>
                      {task.fecha_vencimiento ? (
                        <time>{String(task.fecha_vencimiento).slice(0, 10)}</time>
                      ) : null}
                    </div>
                    <strong>{recordTitle(task, 'tasks')}</strong>
                    {task.proxima_accion ? <p>{String(task.proxima_accion)}</p> : null}
                    <button
                      className="connection-open-button"
                      onClick={() => onOpenRecord('tasks', task)}
                      type="button"
                    >
                      Abrir tarea
                      <ArrowUpRight aria-hidden="true" size={14} />
                    </button>
                  </article>
                ))
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
