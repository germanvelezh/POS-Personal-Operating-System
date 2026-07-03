import { ArrowUpRight, ExternalLink, Loader2, Pencil, Trash2 } from 'lucide-react';

import {
  formatCellValue,
  getStatusTone,
  humanize,
  type EntityPageConfig
} from '../../entities/meta';
import type { EntityKey, EntityRecord } from '../../services/entities';
import type { WorkspaceAction } from '../../services/workspace';
import { Badge } from '../ui/Badge';
import { getWorkspaceActions } from './actions';

export function EntityDetailCard({
  config,
  currentSelectedId,
  entity,
  onDelete,
  onEdit,
  onOpen,
  onWorkspaceAction,
  record,
  saving,
  workspaceAction,
  workspaceMessage
}: {
  config: EntityPageConfig;
  currentSelectedId: string | null;
  entity: EntityKey;
  onDelete: () => void;
  onEdit: (record: EntityRecord) => void;
  onOpen: () => void;
  onWorkspaceAction: (action: WorkspaceAction) => void;
  record: EntityRecord;
  saving: boolean;
  workspaceAction: WorkspaceAction | null;
  workspaceMessage: string | null;
}) {
  return (
    <div className="entity-detail">
      <div className="panel-header">
        <div>
          <h2>Detalle</h2>
          <p>{currentSelectedId}</p>
        </div>
        <button
          className="button button-secondary"
          onClick={() => onEdit(record)}
          type="button"
        >
          <Pencil aria-hidden="true" size={14} />
          Editar
        </button>
      </div>

      <div className="entity-detail-stack">
        {config.columns.slice(1).map((column) => (
          <div className="entity-detail-row" key={column.field}>
            <span>{column.label}</span>
            {column.tone ? (
              <Badge tone={getStatusTone(record[column.field])}>
                {humanize(record[column.field])}
              </Badge>
            ) : (
              <strong>{formatCellValue(record, column)}</strong>
            )}
          </div>
        ))}
        {config.linkFields
          .filter((link) => record[link.field])
          .map((link) => (
            <a
              className="entity-link-card"
              href={String(record[link.field])}
              key={link.field}
              rel="noreferrer"
              target="_blank"
            >
              {link.label}
              <ExternalLink aria-hidden="true" size={14} />
            </a>
          ))}
      </div>

      <button className="button button-secondary" onClick={onOpen} type="button">
        <ArrowUpRight aria-hidden="true" size={14} />
        Abrir ficha
      </button>

      <div className="entity-workspace-actions">
        {getWorkspaceActions(entity, record).map((item) => {
          const ActionIcon = item.icon;

          return (
            <button
              className="button button-secondary"
              disabled={Boolean(workspaceAction) || saving}
              key={item.action}
              onClick={() => onWorkspaceAction(item.action)}
              type="button"
            >
              {workspaceAction === item.action ? (
                <Loader2 aria-hidden="true" className="spin-icon" size={14} />
              ) : (
                <ActionIcon aria-hidden="true" size={14} />
              )}
              {workspaceAction === item.action ? 'Procesando' : item.label}
            </button>
          );
        })}
      </div>

      {workspaceMessage ? (
        <div className="entity-success" role="status">
          {workspaceMessage}
        </div>
      ) : null}

      {config.canArchive !== false ? (
        <button className="danger-link" disabled={saving} onClick={onDelete} type="button">
          <Trash2 aria-hidden="true" size={14} />
          Archivar
        </button>
      ) : null}
    </div>
  );
}
