import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

import {
  entityIcons,
  entityLabels,
  entityRecordId,
  getStatusTone,
  humanize,
  recordStatus,
  recordTitle
} from '../../entities/meta';
import type { EntityKey, EntityRecord } from '../../services/entities';
import { Badge } from '../ui/Badge';
import type { ConnectionGroup } from './connections';

export function ConnectionList({
  group,
  onOpenRecord,
  onTaskStatusChange,
  saving = false
}: {
  group: ConnectionGroup;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
  onTaskStatusChange?: (task: EntityRecord, status: string) => void;
  saving?: boolean;
}) {
  const Icon = entityIcons[group.entity];

  return (
    <section className="connection-section">
      <div className="connection-section-header">
        <div className="connection-section-title">
          <span className="connection-section-icon">
            <Icon aria-hidden="true" size={16} />
          </span>
          <div>
            <h3>{group.label}</h3>
            <p>{group.description}</p>
          </div>
        </div>
        <Badge tone="neutral">{group.records.length}</Badge>
      </div>

      {group.records.length === 0 ? (
        <div className="connection-empty">{group.emptyText}</div>
      ) : (
        <div className="connection-list">
          {group.records.map((record) => {
            const id = entityRecordId(record, group.entity);
            const status = recordStatus(record, group.entity);
            const nextAction = String(record.proxima_accion ?? '').trim();
            const amount = record.valor_estimado ?? record.valor;
            const dueDate = record.fecha_vencimiento ?? record.fecha_cierre_esperada;

            return (
              <article className="connection-card" key={id}>
                <div className="connection-card-main">
                  <div>
                    <strong>{recordTitle(record, group.entity)}</strong>
                    <small>{id}</small>
                  </div>
                  {status ? <Badge tone={getStatusTone(status)}>{humanize(status)}</Badge> : null}
                </div>

                <div className="connection-card-meta">
                  {amount !== undefined && amount !== null && amount !== '' ? (
                    <span>
                      {new Intl.NumberFormat('es-CO', {
                        currency: String(record.moneda ?? 'COP') || 'COP',
                        maximumFractionDigits: 0,
                        style: 'currency'
                      }).format(Number(amount))}
                    </span>
                  ) : null}
                  {dueDate ? <span>{String(dueDate).slice(0, 10)}</span> : null}
                  {nextAction ? <span>{nextAction}</span> : null}
                </div>

                <div className="connection-card-actions">
                  {group.entity === 'tasks' && String(record.estado ?? '') !== 'terminada' ? (
                    <button
                      aria-label={`Completar ${recordTitle(record, group.entity)}`}
                      className="connection-complete-button"
                      disabled={saving}
                      onClick={() => onTaskStatusChange?.(record, 'terminada')}
                      type="button"
                    >
                      <CheckCircle2 aria-hidden="true" size={14} />
                      Completar
                    </button>
                  ) : null}
                  {group.entity !== 'milestones' ? (
                    <button
                      className="connection-open-button"
                      onClick={() => onOpenRecord(group.entity, record)}
                      type="button"
                    >
                      Abrir {entityLabels[group.entity].singular.toLowerCase()}
                      <ArrowUpRight aria-hidden="true" size={14} />
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
