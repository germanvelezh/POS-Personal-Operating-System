import { useState, type DragEvent } from 'react';
import { ArrowUpRight, CheckCircle2, SquareKanban } from 'lucide-react';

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
  onOpenRecord,
  onStatusChange,
  saving
}: {
  group: ConnectionGroup;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
  onStatusChange: (task: EntityRecord, status: string) => void;
  saving: boolean;
}) {
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  function handleDrop(event: DragEvent<HTMLElement>, status: string) {
    event.preventDefault();
    setDragOverColumn(null);

    if (saving) {
      return;
    }

    const id = event.dataTransfer.getData('text/plain');
    const task = group.records.find((candidate) => entityRecordId(candidate, 'tasks') === id);

    if (task && String(task.estado ?? '') !== status) {
      onStatusChange(task, status);
    }
  }

  return (
    <section className="connection-section">
      <div className="connection-section-header">
        <div className="connection-section-title">
          <span className="connection-section-icon">
            <SquareKanban aria-hidden="true" size={16} />
          </span>
          <div>
            <h3>Tablero de tareas</h3>
            <p>Gestión operativa por estado, prioridad y vencimiento. Arrastra para mover.</p>
          </div>
        </div>
        <Badge tone="neutral">{group.records.length}</Badge>
      </div>

      <div className="project-task-board">
        {taskBoardColumns.map((column) => {
          const tasks = group.records.filter((task) => task.estado === column.value);

          return (
            <section
              aria-label={`Columna ${column.label}`}
              className={
                dragOverColumn === column.value
                  ? 'task-board-column drop-target'
                  : 'task-board-column'
              }
              key={column.value}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                setDragOverColumn(column.value);
              }}
              onDrop={(event) => handleDrop(event, column.value)}
            >
              <div className="task-board-column-header">
                <h4>{column.label}</h4>
                <span>{tasks.length}</span>
              </div>

              {tasks.length === 0 ? (
                <div className="task-board-empty">Sin tareas</div>
              ) : (
                tasks.map((task) => (
                  <article
                    className="task-board-card"
                    draggable={!saving}
                    key={entityRecordId(task, 'tasks')}
                    onDragEnd={() => setDragOverColumn(null)}
                    onDragStart={(event) => {
                      event.dataTransfer.setData('text/plain', entityRecordId(task, 'tasks'));
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                  >
                    <div className="task-board-card-top">
                      <Badge tone={getStatusTone(task.prioridad)}>{humanize(task.prioridad)}</Badge>
                      {task.fecha_vencimiento ? (
                        <time>{String(task.fecha_vencimiento).slice(0, 10)}</time>
                      ) : null}
                    </div>
                    <strong>{recordTitle(task, 'tasks')}</strong>
                    {task.proxima_accion ? <p>{String(task.proxima_accion)}</p> : null}
                    <div className="task-board-card-actions">
                      <label className="task-status-select">
                        <span className="sr-only">Estado de {String(task.titulo ?? 'tarea')}</span>
                        <select
                          aria-label={`Cambiar estado de ${String(task.titulo ?? 'tarea')}`}
                          disabled={saving}
                          onChange={(event) => onStatusChange(task, event.target.value)}
                          value={String(task.estado ?? 'pendiente')}
                        >
                          {taskBoardColumns.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </label>
                      {String(task.estado ?? '') !== 'terminada' ? (
                        <button
                          aria-label={`Completar ${String(task.titulo ?? 'tarea')}`}
                          className="connection-complete-button"
                          disabled={saving}
                          onClick={() => onStatusChange(task, 'terminada')}
                          type="button"
                        >
                          <CheckCircle2 aria-hidden="true" size={13} />
                          Completar
                        </button>
                      ) : null}
                      <button
                        className="connection-open-button"
                        onClick={() => onOpenRecord('tasks', task)}
                        type="button"
                      >
                        Abrir
                        <ArrowUpRight aria-hidden="true" size={14} />
                      </button>
                    </div>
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
