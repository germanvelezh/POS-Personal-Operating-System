import { useState, type DragEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';

import { humanize, recordTitle } from '../../entities/meta';
import type { EntityRecord } from '../../services/entities';

const pipelineStages = [
  'nueva',
  'calificada',
  'en_descubrimiento',
  'propuesta_pendiente',
  'propuesta_enviada',
  'negociacion',
  'ganada'
];

const closedStages = ['perdida', 'pausada'];

const stageOptions = [...pipelineStages, ...closedStages];

function formatMoney(value: number) {
  return new Intl.NumberFormat('es-CO', {
    currency: 'COP',
    maximumFractionDigits: 0,
    style: 'currency'
  }).format(value);
}

export function PipelineBoard({
  onOpenRecord,
  onStageChange,
  records,
  resolveClientLabel,
  saving
}: {
  onOpenRecord: (record: EntityRecord) => void;
  onStageChange: (record: EntityRecord, stage: string) => void;
  records: EntityRecord[];
  resolveClientLabel: (clientId: string) => string;
  saving: boolean;
}) {
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const columns = [
    ...pipelineStages.map((stage) => ({
      records: records.filter((record) => String(record.estado ?? '') === stage),
      droppable: true,
      stage,
      title: humanize(stage)
    })),
    {
      records: records.filter((record) => closedStages.includes(String(record.estado ?? ''))),
      droppable: false,
      stage: 'cerradas',
      title: 'Perdidas / Pausadas'
    }
  ];

  function handleDrop(event: DragEvent<HTMLElement>, stage: string) {
    event.preventDefault();
    setDragOverStage(null);

    if (saving) {
      return;
    }

    const id = event.dataTransfer.getData('text/plain');
    const record = records.find((candidate) => String(candidate.oportunidad_id ?? '') === id);

    if (record && String(record.estado ?? '') !== stage) {
      onStageChange(record, stage);
    }
  }

  return (
    <div className="pipeline-board" role="list">
      {columns.map((column) => {
        const total = column.records.reduce(
          (sum, record) => sum + (Number(record.valor_estimado) || 0),
          0
        );

        return (
          <section
            aria-label={`Etapa ${column.title}`}
            className={
              column.droppable && dragOverStage === column.stage
                ? 'pipeline-column drop-target'
                : 'pipeline-column'
            }
            key={column.stage}
            onDragOver={
              column.droppable
                ? (event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = 'move';
                    setDragOverStage(column.stage);
                  }
                : undefined
            }
            onDrop={column.droppable ? (event) => handleDrop(event, column.stage) : undefined}
            role="listitem"
          >
            <header className="pipeline-column-header">
              <strong>{column.title}</strong>
              <span>{column.records.length}</span>
            </header>
            <p className="pipeline-column-total">{formatMoney(total)}</p>

            <div className="pipeline-column-cards">
              {column.records.length === 0 ? (
                <p className="pipeline-empty">Sin oportunidades</p>
              ) : (
                column.records.map((record) => {
                  const clientLabel = resolveClientLabel(String(record.cliente_id ?? ''));
                  const probability = String(record.probabilidad ?? '').trim();

                  return (
                    <article
                      className="pipeline-card"
                      draggable={!saving}
                      key={String(record.oportunidad_id)}
                      onDragEnd={() => setDragOverStage(null)}
                      onDragStart={(event) => {
                        event.dataTransfer.setData(
                          'text/plain',
                          String(record.oportunidad_id ?? '')
                        );
                        event.dataTransfer.effectAllowed = 'move';
                      }}
                    >
                      <strong>{recordTitle(record, 'opportunities')}</strong>
                      <div className="pipeline-card-meta">
                        {clientLabel ? <span>{clientLabel}</span> : null}
                        {record.valor_estimado ? (
                          <span>{formatMoney(Number(record.valor_estimado) || 0)}</span>
                        ) : null}
                        {probability ? <span>{probability}%</span> : null}
                        {record.fecha_cierre_esperada ? (
                          <span>{String(record.fecha_cierre_esperada).slice(0, 10)}</span>
                        ) : null}
                      </div>
                      <div className="pipeline-card-actions">
                        <label className="pipeline-stage-select">
                          <span className="visually-hidden">Cambiar etapa</span>
                          <select
                            disabled={saving}
                            onChange={(event) => onStageChange(record, event.target.value)}
                            value={String(record.estado ?? '')}
                          >
                            {stageOptions.map((stage) => (
                              <option key={stage} value={stage}>
                                {humanize(stage)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          className="pipeline-open-button"
                          onClick={() => onOpenRecord(record)}
                          type="button"
                        >
                          Abrir
                          <ArrowUpRight aria-hidden="true" size={13} />
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
