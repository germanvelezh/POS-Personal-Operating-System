import { Save, X } from 'lucide-react';
import { FormEvent, Fragment } from 'react';

import type { EntityPageConfig, FieldConfig, RelationKey } from '../../entities/meta';

function EntityField({
  field,
  onChange,
  options,
  value
}: {
  field: FieldConfig;
  onChange: (field: string, value: string) => void;
  options?: Array<{ label: string; value: string }>;
  value: string;
}) {
  const id = `entity-field-${field.name}`;
  const selectOptions = options ?? field.options ?? [];
  const hasCurrentValue = value && selectOptions.some((option) => option.value === value);

  if (field.type === 'select') {
    return (
      <label className={`entity-field${field.wide ? ' entity-field-wide' : ''}`} htmlFor={id}>
        <span>{field.label}</span>
        <select
          aria-required={field.required}
          id={id}
          onChange={(event) => onChange(field.name, event.target.value)}
          required={field.required}
          value={value}
        >
          <option value="">Seleccionar</option>
          {value && !hasCurrentValue ? (
            <option value={value}>{`Actual: ${value}`}</option>
          ) : null}
          {selectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (field.type === 'textarea') {
    return (
      <label className="entity-field entity-field-wide" htmlFor={id}>
        <span>{field.label}</span>
        <textarea
          aria-required={field.required}
          id={id}
          onChange={(event) => onChange(field.name, event.target.value)}
          required={field.required}
          rows={4}
          value={value}
        />
      </label>
    );
  }

  return (
    <label className={`entity-field${field.wide ? ' entity-field-wide' : ''}`} htmlFor={id}>
      <span>{field.label}</span>
      <input
        aria-required={field.required}
        id={id}
        inputMode={field.type === 'number' ? 'decimal' : undefined}
        onChange={(event) => onChange(field.name, event.target.value)}
        required={field.required}
        type={field.type ?? 'text'}
        value={value}
      />
    </label>
  );
}

export function EntityFormPanel({
  config,
  formMode,
  formValues,
  onClose,
  onFieldChange,
  onSubmit,
  relationOptions,
  routeLabel,
  saving
}: {
  config: EntityPageConfig;
  formMode: 'create' | 'edit';
  formValues: Record<string, string>;
  onClose: () => void;
  onFieldChange: (field: string, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  relationOptions: Partial<Record<RelationKey, Array<{ label: string; value: string }>>>;
  routeLabel: string;
  saving: boolean;
}) {
  const firstGroup = config.fields.find((field) => field.group)?.group;
  const essentialFields = config.fields.filter(
    (field, index) => field.required || (firstGroup ? field.group === firstGroup : index < 4)
  );
  const essentialNames = new Set(essentialFields.map((field) => field.name));
  const advancedFields = config.fields.filter((field) => !essentialNames.has(field.name));

  function renderFields(fields: FieldConfig[]) {
    return fields.map((field, index) => {
      const previousGroup = fields[index - 1]?.group;
      const showGroupLabel = Boolean(field.group) && field.group !== previousGroup;
      const dynamicRelation = field.relationBy?.map[formValues[field.relationBy.sourceField] ?? ''];

      return (
        <Fragment key={field.name}>
          {showGroupLabel ? <p className="entity-form-group-label">{field.group}</p> : null}
          <EntityField
            field={field}
            onChange={onFieldChange}
            options={
              field.relation
                ? relationOptions[field.relation]
                : dynamicRelation
                  ? relationOptions[dynamicRelation]
                  : undefined
            }
            value={formValues[field.name] ?? ''}
          />
        </Fragment>
      );
    });
  }

  return (
    <form className="entity-form" onSubmit={onSubmit}>
      <div className="panel-header">
        <div>
          <h2>{formMode === 'edit' ? 'Editar' : 'Nuevo registro'}</h2>
          <p>{routeLabel}</p>
        </div>
        <button
          aria-label="Cerrar formulario"
          className="icon-button"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" size={16} />
        </button>
      </div>

      <div className="entity-form-grid">
        {renderFields(essentialFields)}
      </div>

      {advancedFields.length > 0 ? (
        <details className="entity-form-advanced" open={formMode === 'edit'}>
          <summary>Más información</summary>
          <div className="entity-form-grid">{renderFields(advancedFields)}</div>
        </details>
      ) : null}

      <div className="entity-form-actions">
        <button className="button button-secondary" onClick={onClose} type="button">
          Cancelar
        </button>
        <button className="button button-primary" disabled={saving} type="submit">
          <Save aria-hidden="true" size={15} />
          {saving ? 'Guardando' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}
