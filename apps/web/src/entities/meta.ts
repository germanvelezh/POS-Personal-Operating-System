import {
  BriefcaseBusiness,
  FilePlus2,
  Lightbulb,
  ListChecks,
  ReceiptText,
  SquareKanban,
  UsersRound
} from 'lucide-react';

import type { BadgeTone } from '../components/ui/Badge';
import type { EntityKey, EntityRecord } from '../services/entities';
import { entityPageConfigs, relationConfigs } from './configs';

export type FieldType = 'date' | 'email' | 'number' | 'select' | 'tel' | 'text' | 'textarea' | 'url';
export type RelationKey = 'clients' | 'projects';

export type FieldConfig = {
  group?: string;
  label: string;
  name: string;
  options?: Array<{ label: string; value: string }>;
  relation?: RelationKey;
  required?: boolean;
  type?: FieldType;
};

export type ColumnConfig = {
  field: string;
  label: string;
  tone?: boolean;
  type?: 'currency' | 'date' | 'link' | 'number' | 'text';
};

export type ViewConfig = {
  label: string;
  status?: string;
};

export type EntityPageConfig = {
  columns: ColumnConfig[];
  defaultValues: Record<string, string>;
  entity: EntityKey;
  fields: FieldConfig[];
  idField: string;
  linkFields: Array<{ field: string; label: string }>;
  statusField: string;
  titleField: string;
  views: ViewConfig[];
};

export type RelatedRecords = Partial<Record<EntityKey, EntityRecord[]>>;

export const entityLabels: Record<EntityKey, { label: string; singular: string; path: string }> = {
  clients: { label: 'Clientes', path: '/clients', singular: 'Cliente' },
  ideas: { label: 'Ideas', path: '/ideas', singular: 'Idea' },
  invoices: { label: 'Facturas', path: '/invoices', singular: 'Factura' },
  opportunities: {
    label: 'Oportunidades',
    path: '/opportunities',
    singular: 'Oportunidad'
  },
  projects: { label: 'Proyectos', path: '/projects', singular: 'Proyecto' },
  tasks: { label: 'Tareas', path: '/tasks', singular: 'Tarea' }
};

export const archiveStates: Record<EntityKey, string> = {
  clients: 'inactivo',
  ideas: 'archivada',
  invoices: 'cancelada',
  opportunities: 'pausada',
  projects: 'cancelado',
  tasks: 'cancelada'
};

export const entityIcons: Record<EntityKey, typeof FilePlus2> = {
  clients: UsersRound,
  ideas: Lightbulb,
  invoices: ReceiptText,
  opportunities: BriefcaseBusiness,
  projects: SquareKanban,
  tasks: ListChecks
};

export const numberFieldNames = new Set([
  'dinero_potencial',
  'esfuerzo',
  'impacto',
  'probabilidad',
  'score_prioridad',
  'urgencia',
  'valor',
  'valor_estimado'
]);

export function humanize(value: unknown) {
  const text = String(value ?? '').trim();

  if (!text) {
    return 'Sin dato';
  }

  return text
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

export function getStatusTone(value: unknown): BadgeTone {
  const status = String(value ?? '').toLowerCase();

  if (
    ['activo', 'aprobada', 'ganada', 'pagada', 'terminada', 'verde', 'cerrado'].includes(status)
  ) {
    return 'success';
  }

  if (
    [
      'bloqueado',
      'bloqueada',
      'cancelado',
      'cancelada',
      'descartada',
      'inactivo',
      'perdida',
      'rojo',
      'vencida'
    ].includes(status)
  ) {
    return 'danger';
  }

  if (
    [
      'amarillo',
      'borrador',
      'en_progreso',
      'en_revision',
      'negociacion',
      'pagada_parcialmente',
      'pendiente',
      'propuesta_enviada',
      'propuesta_pendiente'
    ].includes(status)
  ) {
    return 'warning';
  }

  if (['capturada', 'nueva', 'planeado', 'priorizada', 'prospecto'].includes(status)) {
    return 'info';
  }

  return 'neutral';
}

export function formatCellValue(record: EntityRecord, column: ColumnConfig) {
  const value = record[column.field];

  if (column.type === 'currency' && value !== undefined && value !== null && value !== '') {
    return new Intl.NumberFormat('es-CO', {
      currency: String(record.moneda ?? 'COP') || 'COP',
      maximumFractionDigits: 0,
      style: 'currency'
    }).format(Number(value));
  }

  if (column.type === 'date' && value) {
    return String(value).slice(0, 10);
  }

  if (column.type === 'link') {
    return value ? 'Abrir' : 'Sin enlace';
  }

  if (column.type === 'number' && value !== undefined && value !== null && value !== '') {
    return String(value);
  }

  return String(value ?? '').trim() || 'Sin dato';
}

export function recordId(record: EntityRecord, config: EntityPageConfig) {
  return String(record[config.idField] ?? '');
}

export function entityRecordId(record: EntityRecord, entity: EntityKey) {
  return recordId(record, entityPageConfigs[entity]);
}

export function recordTitle(record: EntityRecord, entity: EntityKey) {
  const config = entityPageConfigs[entity];
  const title = String(record[config.titleField] ?? '').trim();
  const id = entityRecordId(record, entity);

  return title || id || 'Sin título';
}

export function recordStatus(record: EntityRecord, entity: EntityKey) {
  const config = entityPageConfigs[entity];

  return record[config.statusField];
}

export function entityRecordPath(entity: EntityKey, record: EntityRecord) {
  const id = entityRecordId(record, entity);

  return id ? `${entityLabels[entity].path}/${id}` : entityLabels[entity].path;
}

export function sameId(record: EntityRecord, field: string, value: unknown) {
  return String(record[field] ?? '') === String(value ?? '');
}

export function hasValue(value: unknown) {
  return String(value ?? '').trim().length > 0;
}

export function isOpenTask(record: EntityRecord) {
  const status = String(record.estado ?? '').toLowerCase();

  return !['cancelada', 'terminada'].includes(status);
}

function findRelatedRecord(
  relatedRecords: RelatedRecords,
  relation: RelationKey,
  id: unknown
) {
  const relationConfig = relationConfigs[relation];
  const records = relatedRecords[relationConfig.entity] ?? [];

  return records.find((record) => sameId(record, relationConfig.idField, id));
}

function formatRelationValue(
  field: FieldConfig,
  value: unknown,
  relatedRecords: RelatedRecords
) {
  if (!field.relation || !hasValue(value)) {
    return '';
  }

  const relatedRecord = findRelatedRecord(relatedRecords, field.relation, value);

  if (!relatedRecord) {
    return String(value ?? '');
  }

  return `${recordTitle(relatedRecord, relationConfigs[field.relation].entity)} · ${value}`;
}

export function formatFieldValue(
  record: EntityRecord,
  field: FieldConfig,
  relatedRecords: RelatedRecords
) {
  const value = record[field.name];

  if (field.relation) {
    return formatRelationValue(field, value, relatedRecords) || 'Sin dato';
  }

  if (field.options) {
    const option = field.options.find((item) => item.value === value);

    return option?.label ?? humanize(value);
  }

  if (field.type === 'number' && hasValue(value)) {
    return String(value);
  }

  if (field.type === 'date' && value) {
    return String(value).slice(0, 10);
  }

  return String(value ?? '').trim() || 'Sin dato';
}
