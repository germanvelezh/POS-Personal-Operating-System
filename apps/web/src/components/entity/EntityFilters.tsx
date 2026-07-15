import { RotateCcw, SlidersHorizontal } from 'lucide-react';

import type { FieldConfig, RelationKey } from '../../entities/meta';
import type {
  DatePreset,
  EntityFilterState,
  RelationFilterDefinition
} from '../../entities/filtering';

type RelationControl = RelationFilterDefinition & {
  options: Array<{ label: string; value: string }>;
};

const datePresetOptions: Array<{ label: string; value: DatePreset }> = [
  { label: 'Cualquier fecha', value: '' },
  { label: 'Vencidas', value: 'overdue' },
  { label: 'Hoy', value: 'today' },
  { label: 'Próximos 7 días', value: 'next7' },
  { label: 'Sin fecha', value: 'without_date' }
];

export function EntityFilters({
  activeCount,
  dateFields,
  facetFields,
  filters,
  onChange,
  onClear,
  onToggle,
  open,
  relationControls
}: {
  activeCount: number;
  dateFields: FieldConfig[];
  facetFields: FieldConfig[];
  filters: EntityFilterState;
  onChange: (filters: EntityFilterState) => void;
  onClear: () => void;
  onToggle: () => void;
  open: boolean;
  relationControls: RelationControl[];
}) {
  const selectedDateField = filters.dateField || dateFields[0]?.name || '';

  return (
    <>
      <button
        aria-expanded={open}
        className={
          activeCount > 0
            ? 'button button-secondary entity-filter-toggle entity-filter-toggle-active'
            : 'button button-secondary entity-filter-toggle'
        }
        onClick={onToggle}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" size={15} />
        Filtros
        {activeCount > 0 ? (
          <span aria-label={`${activeCount} filtros activos`}>{activeCount}</span>
        ) : null}
      </button>

      {open ? (
        <section aria-label="Filtros del listado" className="entity-filter-panel">
          <div className="entity-filter-grid">
            {relationControls.map((control) => (
              <label key={control.key}>
                <span>{control.label}</span>
                <select
                  onChange={(event) =>
                    onChange({
                      ...filters,
                      relations: { ...filters.relations, [control.key]: event.target.value }
                    })
                  }
                  value={filters.relations[control.key] ?? ''}
                >
                  <option value="">Todos</option>
                  {control.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}

            {facetFields.map((field) => (
              <label key={field.name}>
                <span>{field.label}</span>
                <select
                  onChange={(event) =>
                    onChange({
                      ...filters,
                      facets: { ...filters.facets, [field.name]: event.target.value }
                    })
                  }
                  value={filters.facets[field.name] ?? ''}
                >
                  <option value="">Todos</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}

            {dateFields.length > 1 ? (
              <label>
                <span>Fecha a filtrar</span>
                <select
                  onChange={(event) => onChange({ ...filters, dateField: event.target.value })}
                  value={selectedDateField}
                >
                  {dateFields.map((field) => (
                    <option key={field.name} value={field.name}>
                      {field.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            {dateFields.length > 0 ? (
              <>
                <label>
                  <span>{dateFields.length === 1 ? dateFields[0]?.label : 'Periodo'}</span>
                  <select
                    onChange={(event) =>
                      onChange({
                        ...filters,
                        dateFrom: '',
                        datePreset: event.target.value as DatePreset,
                        dateTo: ''
                      })
                    }
                    value={filters.datePreset}
                  >
                    {datePresetOptions.map((option) => (
                      <option key={option.value || 'all'} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Desde</span>
                  <input
                    onChange={(event) =>
                      onChange({ ...filters, dateFrom: event.target.value, datePreset: '' })
                    }
                    type="date"
                    value={filters.dateFrom}
                  />
                </label>
                <label>
                  <span>Hasta</span>
                  <input
                    onChange={(event) =>
                      onChange({ ...filters, datePreset: '', dateTo: event.target.value })
                    }
                    type="date"
                    value={filters.dateTo}
                  />
                </label>
              </>
            ) : null}
          </div>

          <div className="entity-filter-footer">
            <p>Combina relaciones, atributos y fechas para reducir el listado.</p>
            <button
              className="link-button"
              disabled={activeCount === 0}
              onClick={onClear}
              type="button"
            >
              <RotateCcw aria-hidden="true" size={14} />
              Limpiar filtros
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
