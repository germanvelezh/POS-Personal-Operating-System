import { useRef } from 'react';

import { useDialogFocus } from '../../hooks/useDialogFocus';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  pending?: boolean;
  pendingLabel?: string;
  tone?: 'danger' | 'primary';
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  pending = false,
  pendingLabel = 'Procesando…',
  tone = 'danger',
  onCancel,
  onConfirm
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);
  useDialogFocus(open, dialogRef, onCancel);

  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-label={title}
        aria-modal="true"
        className="confirm-dialog"
        ref={dialogRef}
        role="alertdialog"
        tabIndex={-1}
      >
        <h2>{title}</h2>
        <p>{description}</p>
        <div className="confirm-dialog-actions">
          <button className="button button-secondary" onClick={onCancel} type="button">
            Cancelar
          </button>
          <button
            className={tone === 'danger' ? 'button button-danger' : 'button button-primary'}
            disabled={pending}
            onClick={onConfirm}
            type="button"
          >
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
