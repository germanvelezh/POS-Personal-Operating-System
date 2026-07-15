import {
  BookOpenCheck,
  BriefcaseBusiness,
  CheckSquare,
  CircleAlert,
  Contact,
  FileText,
  Lightbulb,
  ReceiptText,
  Target,
  UserRound,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const quickCreateActions = [
  {
    label: 'Nueva idea',
    detail: 'Captura hipótesis, score y próxima acción.',
    icon: Lightbulb,
    tone: 'amber',
    to: '/ideas?new=1'
  },
  {
    label: 'Nueva necesidad',
    detail: 'Registra un dolor detectado y su evidencia.',
    icon: CircleAlert,
    tone: 'amber',
    to: '/needs?new=1'
  },
  {
    label: 'Nuevo cliente',
    detail: 'Crea ficha 360 y carpeta Drive.',
    icon: UserRound,
    tone: 'blue',
    to: '/clients?new=1'
  },
  {
    label: 'Nuevo contacto',
    detail: 'Vincula una persona a su cliente.',
    icon: Contact,
    tone: 'blue',
    to: '/contacts?new=1'
  },
  {
    label: 'Nuevo proyecto',
    detail: 'Define owner, semáforo y entregables.',
    icon: BriefcaseBusiness,
    tone: 'green',
    to: '/projects?new=1'
  },
  {
    label: 'Nueva tarea',
    detail: 'Asigna prioridad, fecha y proyecto.',
    icon: CheckSquare,
    tone: 'neutral',
    to: '/tasks?new=1'
  },
  {
    label: 'Nuevo entrenamiento',
    detail: 'Define el objetivo, la fecha y el costo.',
    icon: BookOpenCheck,
    tone: 'green',
    to: '/trainings?new=1'
  },
  {
    label: 'Nueva oportunidad',
    detail: 'Agrega etapa, valor y siguiente paso.',
    icon: Target,
    tone: 'purple',
    to: '/opportunities?new=1'
  },
  {
    label: 'Nueva factura',
    detail: 'Prepara documento y seguimiento.',
    icon: ReceiptText,
    tone: 'red',
    to: '/invoices?new=1'
  },
  {
    label: 'Nuevo documento',
    detail: 'Brief, investigación o reporte semanal.',
    icon: FileText,
    tone: 'blue',
    to: '/documents'
  }
];

type QuickCreateModalProps = {
  open: boolean;
  onClose: () => void;
};

export function QuickCreateModal({ open, onClose }: QuickCreateModalProps) {
  const navigate = useNavigate();

  if (!open) {
    return null;
  }

  function openAction(to: string) {
    onClose();
    navigate(to);
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-label="Crear rapido"
        aria-modal="true"
        className="quick-modal"
        role="dialog"
      >
        <div className="modal-header">
          <div>
            <h2>Crear rápido</h2>
            <p>Captura en segundos. Quedará listo para conectarse a Google Workspace.</p>
          </div>
          <button
            aria-label="Cerrar modal"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="quick-grid">
          {quickCreateActions.map((action) => {
            const Icon = action.icon;

            return (
            <button
              className={`quick-action quick-action-${action.tone}`}
              key={action.label}
              onClick={() => openAction(action.to)}
              type="button"
            >
              <span className="quick-action-icon">
                <Icon aria-hidden="true" size={18} strokeWidth={2} />
              </span>
              <span>
                <strong>{action.label}</strong>
                <small>{action.detail}</small>
              </span>
            </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
