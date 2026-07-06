import { ArrowDown, ArrowUp, ExternalLink } from 'lucide-react';
import { CSSProperties, KeyboardEvent, useMemo, useState } from 'react';

import {
  formatCellValue,
  getStatusTone,
  humanize,
  recordId,
  type ColumnConfig,
  type EntityPageConfig,
  type RelationKey
} from '../../entities/meta';
import type { EntityRecord } from '../../services/entities';
import { Badge } from '../ui/Badge';

type RelationTitles = Partial<Record<RelationKey, Record<string, string>>>;

function resolveCell(record: EntityRecord, column: ColumnConfig, relationTitles?: RelationTitles) {
  if (column.relation) {
    const raw = String(record[column.field] ?? '').trim();

    if (!raw) {
      return 'Sin dato';
    }

    return relationTitles?.[column.relation]?.[raw] ?? raw;
  }

  return formatCellValue(record, column);
}

function compareRecords(a: EntityRecord, b: EntityRecord, column: ColumnConfig) {
  const left = a[column.field];
  const right = b[column.field];

  if (column.type === 'number' || column.type === 'currency') {
    return (Number(left) || 0) - (Number(right) || 0);
  }

  return String(left ?? '').localeCompare(String(right ?? ''), 'es', { sensitivity: 'base' });
}

export function EntityTable({
  config,
  currentSelectedId,
  entityColumns,
  onRowKeyDown,
  onSelectRecord,
  records,
  relationTitles
}: {
  config: EntityPageConfig;
  currentSelectedId: string | null;
  entityColumns: string;
  onRowKeyDown: (event: KeyboardEvent<HTMLDivElement>, record: EntityRecord) => void;
  onSelectRecord: (record: EntityRecord) => void;
  records: EntityRecord[];
  relationTitles?: RelationTitles;
}) {
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const sortedRecords = useMemo(() => {
    if (!sortField) {
      return records;
    }

    const column = config.columns.find((candidate) => candidate.field === sortField);

    if (!column) {
      return records;
    }

    const factor = sortDirection === 'asc' ? 1 : -1;

    return [...records].sort((a, b) => compareRecords(a, b, column) * factor);
  }, [config, records, sortDirection, sortField]);

  function toggleSort(field: string) {
    if (sortField === field) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'));

      return;
    }

    setSortField(field);
    setSortDirection('asc');
  }

  return (
    <div className="data-table entity-table">
      <div
        className="data-row data-head entity-row"
        style={{ '--entity-columns': entityColumns } as CSSProperties}
      >
        {config.columns.map((column) => (
          <span
            aria-sort={
              sortField === column.field
                ? sortDirection === 'asc'
                  ? 'ascending'
                  : 'descending'
                : undefined
            }
            key={column.field}
          >
            <button
              className="entity-sort-button"
              onClick={() => toggleSort(column.field)}
              type="button"
            >
              {column.label}
              {sortField === column.field ? (
                sortDirection === 'asc' ? (
                  <ArrowUp aria-hidden="true" size={12} />
                ) : (
                  <ArrowDown aria-hidden="true" size={12} />
                )
              ) : null}
            </button>
          </span>
        ))}
      </div>
      {sortedRecords.map((record) => {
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
            style={{ '--entity-columns': entityColumns } as CSSProperties}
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
                <strong key={column.field}>{resolveCell(record, column, relationTitles)}</strong>
              ) : (
                <span key={column.field}>{resolveCell(record, column, relationTitles)}</span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
