import {
  Bell,
  CalendarClock,
  Check,
  ChevronDown,
  Circle,
  Plus,
  Repeat2,
  Trash2,
  Undo2
} from 'lucide-react';
import { FormEvent, useEffect, useId, useMemo, useState } from 'react';

import {
  createAction,
  deleteAction,
  fetchActions,
  updateAction,
  type ActionRecord
} from '../../services/actions';
import { Badge } from '../ui/Badge';

const priorityOptions: ActionRecord['prioridad'][] = ['baja', 'media', 'alta', 'critica'];
const recurrenceOptions: Array<{ label: string; value: ActionRecord['recurrencia'] }> = [
  { label: 'No se repite', value: 'ninguna' },
  { label: 'Cada día', value: 'diaria' },
  { label: 'Cada semana', value: 'semanal' },
  { label: 'Cada mes', value: 'mensual' },
  { label: 'Cada año', value: 'anual' }
];

function priorityTone(priority: ActionRecord['prioridad']) {
  if (priority === 'critica') return 'danger' as const;
  if (priority === 'alta') return 'warning' as const;
  if (priority === 'baja') return 'neutral' as const;
  return 'info' as const;
}

function readableDate(action: ActionRecord) {
  if (!action.fecha) return '';
  return [action.fecha.slice(0, 10), action.hora].filter(Boolean).join(' · ');
}

export function RecordActionList({ entity, parentId }: { entity: string; parentId: string }) {
  const titleId = useId();
  const [actions, setActions] = useState<ActionRecord[]>([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reminder, setReminder] = useState('');
  const [recurrence, setRecurrence] = useState<ActionRecord['recurrencia']>('ninguna');
  const [priority, setPriority] = useState<ActionRecord['prioridad']>('media');
  const [notes, setNotes] = useState('');
  const [advanced, setAdvanced] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removedAction, setRemovedAction] = useState<ActionRecord | null>(null);

  useEffect(() => {
    if (!removedAction) return;
    const timeout = window.setTimeout(() => setRemovedAction(null), 8000);
    return () => window.clearTimeout(timeout);
  }, [removedAction]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    void fetchActions(entity, parentId)
      .then((records) => {
        if (!cancelled) setActions(records);
      })
      .catch((loadError) => {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar las acciones.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [entity, parentId]);

  const sortedActions = useMemo(
    () =>
      [...actions].sort((left, right) => {
        if (left.estado !== right.estado) return left.estado === 'completada' ? 1 : -1;
        return `${left.fecha}${left.hora}`.localeCompare(`${right.fecha}${right.hora}`);
      }),
    [actions]
  );
  const pendingCount = actions.filter((action) => action.estado === 'pendiente').length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    setError(null);

    try {
      const created = await createAction({
        entidad_id: parentId,
        entidad_tipo: entity,
        estado: 'pendiente',
        fecha: date,
        hora: time,
        notas: notes,
        prioridad: priority,
        recordatorio: reminder,
        recurrencia: recurrence,
        titulo: title.trim()
      });
      setActions((current) => [...current, created]);
      setTitle('');
      setDate('');
      setTime('');
      setReminder('');
      setRecurrence('ninguna');
      setPriority('media');
      setNotes('');
      setAdvanced(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'No se pudo crear la acción.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleAction(action: ActionRecord) {
    setSaving(true);
    setError(null);
    const nextStatus = action.estado === 'completada' ? 'pendiente' : 'completada';

    try {
      const updated = await updateAction(action.accion_id, { estado: nextStatus });
      setActions((current) =>
        current.map((candidate) =>
          candidate.accion_id === action.accion_id ? updated : candidate
        )
      );
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'No se pudo actualizar.');
    } finally {
      setSaving(false);
    }
  }

  async function removeAction(action: ActionRecord) {
    setSaving(true);
    setError(null);

    try {
      await deleteAction(action.accion_id);
      setActions((current) =>
        current.filter((candidate) => candidate.accion_id !== action.accion_id)
      );
      setRemovedAction(action);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'No se pudo eliminar.');
    } finally {
      setSaving(false);
    }
  }

  async function undoRemoveAction() {
    if (!removedAction) return;

    setSaving(true);
    setError(null);
    try {
      const restored = await updateAction(removedAction.accion_id, {
        estado: removedAction.estado
      });
      setActions((current) => [...current, restored]);
      setRemovedAction(null);
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : 'No se pudo deshacer.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby={titleId} className="record-actions">
      <div className="record-actions-header">
        <div>
          <h3 id={titleId}>Acciones</h3>
          <p>Pasos concretos con fecha, recordatorio y recurrencia.</p>
        </div>
        <Badge tone={pendingCount > 0 ? 'info' : 'success'}>
          {pendingCount} pendiente{pendingCount === 1 ? '' : 's'}
        </Badge>
      </div>

      <form className="record-action-form" onSubmit={(event) => void handleSubmit(event)}>
        <label className="record-action-title">
          <span>Nueva acción</span>
          <input
            aria-label="Nueva acción"
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ej. Enviar propuesta y agendar seguimiento"
            value={title}
          />
        </label>
        <label>
          <span>Fecha</span>
          <input onChange={(event) => setDate(event.target.value)} type="date" value={date} />
        </label>
        <label>
          <span>Hora</span>
          <input onChange={(event) => setTime(event.target.value)} type="time" value={time} />
        </label>
        <button className="button button-secondary" disabled={saving || !title.trim()} type="submit">
          <Plus aria-hidden="true" size={14} />
          Agregar
        </button>

        <button
          aria-expanded={advanced}
          className="record-action-more"
          onClick={() => setAdvanced((current) => !current)}
          type="button"
        >
          Más opciones
          <ChevronDown aria-hidden="true" className={advanced ? 'rotate-180' : ''} size={14} />
        </button>

        {advanced ? (
          <div className="record-action-advanced">
            <label>
              <span>Prioridad</span>
              <select
                onChange={(event) => setPriority(event.target.value as ActionRecord['prioridad'])}
                value={priority}
              >
                {priorityOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Repetición</span>
              <select
                onChange={(event) => setRecurrence(event.target.value as ActionRecord['recurrencia'])}
                value={recurrence}
              >
                {recurrenceOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Recordatorio</span>
              <input
                onChange={(event) => setReminder(event.target.value)}
                type="datetime-local"
                value={reminder}
              />
            </label>
            <label className="record-action-notes">
              <span>Notas</span>
              <input onChange={(event) => setNotes(event.target.value)} value={notes} />
            </label>
          </div>
        ) : null}
      </form>

      {loading ? <p className="record-actions-state" role="status">Cargando acciones…</p> : null}
      {!loading && sortedActions.length === 0 && !error ? (
        <p className="record-actions-state">No hay acciones. Agrega el próximo paso concreto.</p>
      ) : null}

      <div className="record-action-list">
        {sortedActions.map((action) => {
          const completed = action.estado === 'completada';
          return (
            <article className={completed ? 'record-action record-action-complete' : 'record-action'} key={action.accion_id}>
              <button
                aria-label={completed ? `Reabrir ${action.titulo}` : `Completar ${action.titulo}`}
                className="task-action-toggle"
                disabled={saving}
                onClick={() => void toggleAction(action)}
                type="button"
              >
                {completed ? <Check aria-hidden="true" size={15} /> : <Circle aria-hidden="true" size={15} />}
              </button>
              <div className="record-action-content">
                <strong>{action.titulo}</strong>
                <div>
                  <Badge tone={priorityTone(action.prioridad)}>{action.prioridad}</Badge>
                  {action.fecha ? <span><CalendarClock aria-hidden="true" size={13} />{readableDate(action)}</span> : null}
                  {action.recordatorio ? <span><Bell aria-hidden="true" size={13} />Recordatorio</span> : null}
                  {action.recurrencia !== 'ninguna' ? <span><Repeat2 aria-hidden="true" size={13} />{action.recurrencia}</span> : null}
                </div>
                {action.notas ? <p>{action.notas}</p> : null}
              </div>
              <button
                aria-label={`Eliminar ${action.titulo}`}
                className="task-action-delete"
                disabled={saving}
                onClick={() => void removeAction(action)}
                type="button"
              >
                <Trash2 aria-hidden="true" size={14} />
              </button>
            </article>
          );
        })}
      </div>

      {removedAction ? (
        <div aria-live="polite" className="undo-notice" role="status">
          <span>Acción eliminada.</span>
          <button disabled={saving} onClick={() => void undoRemoveAction()} type="button">
            <Undo2 aria-hidden="true" size={14} />
            Deshacer
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="inline-create-error" role="alert">
          {error.includes('Acciones')
            ? 'Inicializa el sistema en Configuración para crear la hoja de Acciones.'
            : error}
        </p>
      ) : null}
    </section>
  );
}
