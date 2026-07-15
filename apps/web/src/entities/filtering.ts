import type { EntityRecord } from '../services/entities';
import type { EntityPageConfig, FieldConfig, RelationKey } from './meta';
import { relationConfigs } from './configs';

export type DatePreset = '' | 'overdue' | 'today' | 'next7' | 'without_date';

export type RelationFilterDefinition = {
  fieldName?: string;
  key: RelationKey;
  label: string;
  viaProject?: boolean;
};

export type EntityFilterState = {
  dateField: string;
  dateFrom: string;
  datePreset: DatePreset;
  dateTo: string;
  facets: Record<string, string>;
  relations: Partial<Record<RelationKey, string>>;
};

export type RelationRecordMap = Partial<Record<RelationKey, EntityRecord[]>>;

const completedStatuses = new Set([
  'cancelada',
  'cancelado',
  'cerrado',
  'completada',
  'completado',
  'pagada',
  'terminada',
  'terminado'
]);

export function emptyEntityFilters(): EntityFilterState {
  return {
    dateField: '',
    dateFrom: '',
    datePreset: '',
    dateTo: '',
    facets: {},
    relations: {}
  };
}

export function relationFilterDefinitions(config: EntityPageConfig) {
  const definitions: RelationFilterDefinition[] = [];
  const seen = new Set<RelationKey>();

  for (const field of config.fields) {
    if (!field.relation || seen.has(field.relation)) continue;
    definitions.push({ fieldName: field.name, key: field.relation, label: field.label });
    seen.add(field.relation);
  }

  const projectDefinition = definitions.find((definition) => definition.key === 'projects');

  if (projectDefinition && !seen.has('clients')) {
    definitions.unshift({ key: 'clients', label: 'Cliente', viaProject: true });
  }

  return definitions;
}

export function facetFilterFields(config: EntityPageConfig) {
  return config.fields.filter(
    (field): field is FieldConfig & { options: NonNullable<FieldConfig['options']> } =>
      Boolean(field.options?.length) &&
      field.name !== config.statusField &&
      !field.relation &&
      !field.relationBy
  );
}

export function dateFilterFields(config: EntityPageConfig) {
  return config.fields.filter((field) => field.type === 'date');
}

export function relationFilterOptions(relation: RelationKey, records: EntityRecord[]) {
  const relationConfig = relationConfigs[relation];

  return records
    .map((record) => {
      const value = String(record[relationConfig.idField] ?? '').trim();
      const title = String(record[relationConfig.titleField] ?? '').trim();
      return value ? { label: title || value, value } : null;
    })
    .filter((option): option is { label: string; value: string } => Boolean(option))
    .sort((left, right) => left.label.localeCompare(right.label, 'es'));
}

function normalizedDate(value: unknown) {
  return String(value ?? '').trim().slice(0, 10);
}

function localDateStamp(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function matchesRelation(
  record: EntityRecord,
  definition: RelationFilterDefinition,
  expected: string,
  projectsById: Map<string, EntityRecord>
) {
  if (definition.fieldName) {
    return String(record[definition.fieldName] ?? '') === expected;
  }

  if (definition.viaProject) {
    const projectField = String(record.proyecto_id ?? '');
    const project = projectsById.get(projectField);

    return String(project?.cliente_id ?? '') === expected;
  }

  return true;
}

function matchesDatePreset(
  record: EntityRecord,
  config: EntityPageConfig,
  fieldName: string,
  preset: DatePreset,
  today: Date
) {
  if (!preset) return true;

  const value = normalizedDate(record[fieldName]);
  if (preset === 'without_date') return !value;
  if (!value) return false;

  const todayStamp = localDateStamp(today);
  if (preset === 'today') return value === todayStamp;

  if (preset === 'overdue') {
    const status = String(record[config.statusField ?? 'estado'] ?? '').toLowerCase();
    return value < todayStamp && !completedStatuses.has(status);
  }

  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);
  return value >= todayStamp && value <= localDateStamp(nextWeek);
}

export function applyEntityFilters({
  config,
  dateFields,
  filters,
  records,
  relationDefinitions,
  relationRecords,
  today = new Date()
}: {
  config: EntityPageConfig;
  dateFields: FieldConfig[];
  filters: EntityFilterState;
  records: EntityRecord[];
  relationDefinitions: RelationFilterDefinition[];
  relationRecords: RelationRecordMap;
  today?: Date;
}) {
  const dateField = filters.dateField || dateFields[0]?.name || '';
  const projectConfig = relationConfigs.projects;
  const projectsById = new Map(
    (relationRecords.projects ?? []).map((project) => [
      String(project[projectConfig.idField] ?? ''),
      project
    ])
  );

  return records.filter((record) => {
    const matchesRelations = relationDefinitions.every((definition) => {
      const expected = filters.relations[definition.key];
      return !expected || matchesRelation(record, definition, expected, projectsById);
    });
    const matchesFacets = Object.entries(filters.facets).every(
      ([fieldName, expected]) => !expected || String(record[fieldName] ?? '') === expected
    );

    if (!matchesRelations || !matchesFacets) return false;
    if (!dateField) return true;

    const recordDate = normalizedDate(record[dateField]);
    if (filters.dateFrom && (!recordDate || recordDate < filters.dateFrom)) return false;
    if (filters.dateTo && (!recordDate || recordDate > filters.dateTo)) return false;

    return matchesDatePreset(record, config, dateField, filters.datePreset, today);
  });
}

export function activeFilterCount(filters: EntityFilterState) {
  return [
    ...Object.values(filters.relations),
    ...Object.values(filters.facets),
    filters.dateFrom,
    filters.dateTo,
    filters.datePreset
  ].filter(Boolean).length;
}
