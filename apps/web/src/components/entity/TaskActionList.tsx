import { CalendarDays, Check, Circle, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

import type { EntityRecord } from '../../services/entities';
import {
  createTaskAction,
  deriveNextAction,
  parseTaskActions,
  serializeTaskActions,
  type TaskAction
} from './taskActions';

export function TaskActionList({
  onUpdate,
  record,
  saving
}: {
  onUpdate: (patch: EntityRecord) => Promise<void>;
  record: EntityRecord;
  saving: boolean;
}) {
  const [actions, setActions] = useState<TaskAction[]>(() => parseTaskActions(record.checklist));
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setActions(parseTaskActions(record.checklist));
  }, [record.checklist]);

  async function persist(next: TaskAction[]) {
    const previous = actions;
    setActions(next);
    setError(null);

    try {
      await onUpdate({
        checklist: serializeTaskActions(next),
        proxima_accion: deriveNextAction(next)
      });
      return true;
    } catch (updateError) {
      setActions(previous);
      setError(updateError instanceof Error ? updateError.message : 'No se pudieron guardar las acciones.');
      return false;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    if (await persist([...actions, createTaskAction(title, dueDate)])) {
      setTitle('');
      setDueDate('');
    }
  }

  return (
    <section className="task-actions" aria-label="Acciones de la tarea">
      <div className="task-actions-header">
        <div>
          <h3>Acciones</h3>
          <p>Divide la tarea en pasos concretos con fecha, como en Recordatorios o Google Tasks.</p>
        </div>
        <strong>{actions.filter((action) => !action.completed).length} pendientes</strong>
      </div>

      <form className="task-action-form" onSubmit={(event) => void handleSubmit(event)}>
        <label>
          <span>Nueva acción</span>
          <input
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ej. Llamar al cliente"
            required
            value={title}
          />
        </label>
        <label>
          <span>Fecha</span>
          <input
            onChange={(event) => setDueDate(event.target.value)}
            type="date"
            value={dueDate}
          />
        </label>
        <button className="button button-secondary" disabled={saving || !title.trim()} type="submit">
          <Plus aria-hidden="true" size={14} />
          Agregar
        </button>
      </form>

      {actions.length === 0 ? (
        <div className="task-actions-empty">Agrega el primer paso para avanzar esta tarea.</div>
      ) : (
        <div className="task-action-list">
          {actions.map((action) => (
            <div className={action.completed ? 'task-action task-action-complete' : 'task-action'} key={action.id}>
              <button
                aria-label={action.completed ? `Reabrir ${action.title}` : `Completar ${action.title}`}
                className="task-action-toggle"
                disabled={saving}
                onClick={() =>
                  void persist(
                    actions.map((candidate) =>
                      candidate.id === action.id
                        ? { ...candidate, completed: !candidate.completed }
                        : candidate
                    )
                  )
                }
                type="button"
              >
                {action.completed ? <Check aria-hidden="true" size={15} /> : <Circle aria-hidden="true" size={15} />}
              </button>
              <span>{action.title}</span>
              {action.dueDate ? (
                <time dateTime={action.dueDate}>
                  <CalendarDays aria-hidden="true" size={13} />
                  {action.dueDate}
                </time>
              ) : null}
              <button
                aria-label={`Eliminar ${action.title}`}
                className="task-action-delete"
                disabled={saving}
                onClick={() => void persist(actions.filter((candidate) => candidate.id !== action.id))}
                type="button"
              >
                <Trash2 aria-hidden="true" size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error ? <p className="inline-create-error" role="alert">{error}</p> : null}
    </section>
  );
}
