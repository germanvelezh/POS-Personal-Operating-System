import { ExternalLink } from 'lucide-react';
import { KeyboardEvent } from 'react';

import {
  formatCellValue,
  getStatusTone,
  humanize,
  recordId,
  type EntityPageConfig
} from '../../entities/meta';
import type { EntityRecord } from '../../services/entities';
import { Badge } from '../ui/Badge';

export function EntityTable({
  config,
  currentSelectedId,
  entityColumns,
  onRowKeyDown,
  onSelectRecord,
  records
}: {
  config: EntityPageConfig;
  currentSelectedId: string | null;
  entityColumns: string;
  onRowKeyDown: (event: KeyboardEvent<HTMLDivElement>, record: EntityRecord) => void;
  onSelectRecord: (record: EntityRecord) => void;
  records: EntityRecord[];
}) {
  return (
    <div className="data-table entity-table">
      <div
        className="data-row data-head entity-row"
        style={{ gridTemplateColumns: entityColumns }}
      >
        {config.columns.map((column) => (
          <span key={column.field}>{column.label}</span>
        ))}
      </div>
      {records.map((record) => {
        const id = recordId(record, config);

        return (
          <div
            aria-current={id === currentSelectedId ? 'true' : undefined}
            className={
              id === currentSelectedId
                ? 'data-row entity-row entity-row-active'
                : 'data-row entity-row'
            }
            key={id}
            onClick={() => onSelectRecord(record)}
            onKeyDown={(event) => onRowKeyDown(event, record)}
            role="button"
            style={{ gridTemplateColumns: entityColumns }}
            tabIndex={0}
          >
            {config.columns.map((column, index) => {
              const value = record[column.field];

              if (column.tone) {
                return (
                  <span key={column.field}>
                    <Badge tone={getStatusTone(value)}>{humanize(value)}</Badge>
                  </span>
                );
              }

              if (column.type === 'link') {
                return (
                  <span className="entity-link-cell" key={column.field}>
                    {value ? <ExternalLink aria-hidden="true" size={14} /> : null}
                    {formatCellValue(record, column)}
                  </span>
                );
              }

              return index === 0 ? (
                <strong key={column.field}>{formatCellValue(record, column)}</strong>
              ) : (
                <span key={column.field}>{formatCellValue(record, column)}</span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
