import { X } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';

import { useDialogFocus } from '../../hooks/useDialogFocus';

export type CloseProjectPayload = {
  resultado: {
    tipo: string;
    metrica?: string;
    valor_esperado?: string;
    valor_real?: string;
    conclusion?: string;
  };
  aprendizaje?: {
    descripcion: string;
    que_funciono?: string;
    que_no_funciono?: string;
    recomendacion_futura?: string;
  };
};

const resultTypes = [
  { label: 'Financiero', value: 'financiero' },
  { label: 'Operativo', value: 'operativo' },
  { label: 'Comercial', value: 'comercial' },
  { label: 'Innovación', value: 'innovacion' },
  { label: 'Satisfacción de cliente', value: 'satisfaccion_cliente' },
  { label: 'Otro', value: 'otro' }
];

type CloseProjectDialogProps = {
  open: boolean;
  projectTitle: string;
  pending: boolean;
  onCancel: () => void;
  onSubmit: (payload: CloseProjectPayload) => void;
};

export function CloseProjectDialog({
  open,
  projectTitle,
  pending,
  onCancel,
  onSubmit
}: CloseProjectDialogProps) {
  const [resultType, setResultType] = useState('operativo');
  const [metric, setMetric] = useState('');
  const [expected, setExpected] = useState('');
  const [actual, setActual] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [learningDescription, setLearningDescription] = useState('');
  const [worked, setWorked] = useState('');
  const [failed, setFailed] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const dialogRef = useRef<HTMLElement>(null);
  useDialogFocus(open, dialogRef, onCancel);

  if (!open) {
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload: CloseProjectPayload = {
      resultado: {
        tipo: resultType,
        metrica: metric.trim() || undefined,
        valor_esperado: expected.trim() || undefined,
        valor_real: actual.trim() || undefined,
        conclusion: conclusion.trim() || undefined
      }
    };

    if (learningDescription.trim()) {
      payload.aprendizaje = {
        descripcion: learningDescription.trim(),
        que_funciono: worked.trim() || undefined,
        que_no_funciono: failed.trim() || undefined,
        recomendacion_futura: recommendation.trim() || undefined
      };
    }

    onSubmit(payload);
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-label="Cerrar proyecto"
        aria-modal="true"
        className="close-project-dialog"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="modal-header">
          <div>
            <h2>Cerrar proyecto</h2>
            <p>
              Registra el resultado de “{projectTitle}”. El aprendizaje es opcional pero
              recomendado.
            </p>
          </div>
          <button aria-label="Cerrar diálogo" className="icon-button" onClick={onCancel} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <form className="close-project-form" onSubmit={handleSubmit}>
          <fieldset>
            <legend>Resultado</legend>
            <div className="close-project-grid">
              <label>
                <span>Tipo</span>
                <select onChange={(event) => setResultType(event.target.value)} value={resultType}>
                  {resultTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Métrica</span>
                <input
                  onChange={(event) => setMetric(event.target.value)}
                  placeholder="Ej: horas ahorradas"
                  type="text"
                  value={metric}
                />
              </label>
              <label>
                <span>Valor esperado</span>
                <input
                  onChange={(event) => setExpected(event.target.value)}
                  type="text"
                  value={expected}
                />
              </label>
              <label>
                <span>Valor real</span>
                <input onChange={(event) => setActual(event.target.value)} type="text" value={actual} />
              </label>
              <label className="close-project-wide">
                <span>Conclusión</span>
                <textarea
                  onChange={(event) => setConclusion(event.target.value)}
                  rows={2}
                  value={conclusion}
                />
              </label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Aprendizaje (opcional)</legend>
            <div className="close-project-grid">
              <label className="close-project-wide">
                <span>Descripción</span>
                <textarea
                  onChange={(event) => setLearningDescription(event.target.value)}
                  placeholder="Qué aprendiste en este proyecto"
                  rows={2}
                  value={learningDescription}
                />
              </label>
              <label>
                <span>Qué funcionó</span>
                <input onChange={(event) => setWorked(event.target.value)} type="text" value={worked} />
              </label>
              <label>
                <span>Qué no funcionó</span>
                <input onChange={(event) => setFailed(event.target.value)} type="text" value={failed} />
              </label>
              <label className="close-project-wide">
                <span>Recomendación futura</span>
                <input
                  onChange={(event) => setRecommendation(event.target.value)}
                  type="text"
                  value={recommendation}
                />
              </label>
            </div>
          </fieldset>

          <div className="confirm-dialog-actions">
            <button className="button button-secondary" onClick={onCancel} type="button">
              Cancelar
            </button>
            <button className="button button-primary" disabled={pending} type="submit">
              {pending ? 'Cerrando…' : 'Cerrar proyecto'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
