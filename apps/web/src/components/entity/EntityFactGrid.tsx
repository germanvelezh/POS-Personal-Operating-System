import {
  formatFieldValue,
  hasValue,
  type EntityPageConfig,
  type RelatedRecords
} from '../../entities/meta';
import type { EntityRecord } from '../../services/entities';

export function EntityFactGrid({
  config,
  record,
  relatedRecords
}: {
  config: EntityPageConfig;
  record: EntityRecord;
  relatedRecords: RelatedRecords;
}) {
  const fields = config.fields.filter(
    (field) =>
      field.name !== config.titleField && (field.required || hasValue(record[field.name]))
  );

  if (fields.length === 0) {
    return null;
  }

  return (
    <div className="entity-fact-grid">
      {fields.map((field) => {
        const value = formatFieldValue(record, field, relatedRecords);
        const isLong = field.type === 'textarea' || value.length > 72;

        return (
          <div
            className={isLong ? 'entity-fact entity-fact-wide' : 'entity-fact'}
            key={field.name}
          >
            <span>{field.label}</span>
            <strong>{value}</strong>
          </div>
        );
      })}
    </div>
  );
}
