import { X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

import { buildRelationOptions } from '../../entities/configs';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { fetchEntityRecords } from '../../services/entities';

type SelectProjectDialogProps = {
  open: boolean;
  title: string;
  description: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: (proyectoId: string) => void;
};

export function SelectProjectDialog({
  open,
  title,
  description,
  pending,
  onCancel,
  onConfirm
}: SelectProjectDialogProps) {
  const [options, setOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  useDialogFocus(open, dialogRef, onCancel);

  useEffect(() => {
    if (!open) {
      return;
    }

    setSelected('');
    setLoading(true);

    let cancelled = false;

    void fetchEntityRecords('projects')
      .then((records) => {
        if (!cancelled) {
          setOptions(buildRelationOptions('projects', records));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOptions([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (selected) {
      onConfirm(selected);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section aria-label={title} aria-modal="true" className="confirm-dialog" ref={dialogRef} role="dialog" tabIndex={-1}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <button aria-label="Cerrar diálogo" className="icon-button" onClick={onCancel} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="select-project-field">
            <span>Proyecto destino</span>
            <select
              onChange={(event) => setSelected(event.target.value)}
              required
              value={selected}
            >
              <option value="">{loading ? 'Cargando proyectos…' : 'Seleccionar proyecto'}</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="confirm-dialog-actions">
            <button className="button button-secondary" onClick={onCancel} type="button">
              Cancelar
            </button>
            <button className="button button-primary" disabled={pending || !selected} type="submit">
              {pending ? 'Convirtiendo…' : 'Convertir en tarea'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
