import {
  Banknote,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCheck,
  CircleAlert,
  Contact,
  FilePlus2,
  FileSignature,
  FlaskConical,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Milestone,
  ReceiptText,
  ScrollText,
  SquareKanban,
  Trophy,
  UsersRound
} from 'lucide-react';

import type { BadgeTone } from '../components/ui/Badge';
import type { EntityKey, EntityRecord } from '../services/entities';
import { entityPageConfigs, relationConfigs } from './configs';

export type FieldType = 'date' | 'email' | 'number' | 'select' | 'tel' | 'text' | 'textarea' | 'url';
export type RelationKey =
  | 'clients'
  | 'ideas'
  | 'invoices'
  | 'needs'
  | 'opportunities'
  | 'projects'
  | 'research';

export type DynamicRelationConfig = {
  map: Partial<Record<string, RelationKey>>;
  sourceField: string;
};

export type FieldConfig = {
  group?: string;
  label: string;
  name: string;
  options?: Array<{ label: string; value: string }>;
  relation?: RelationKey;
  relationBy?: DynamicRelationConfig;
  required?: boolean;
  type?: FieldType;
  wide?: boolean;
};

export type ColumnConfig = {
  field: string;
  label: string;
  relation?: RelationKey;
  relationBy?: DynamicRelationConfig;
  tone?: boolean;
  type?: 'currency' | 'date' | 'link' | 'number' | 'text';
};

export type ViewConfig = {
  label: string;
  status?: string;
};

export type EntityPageConfig = {
  canArchive?: boolean;
  columns: ColumnConfig[];
  defaultValues: Record<string, string>;
  entity: EntityKey;
  fields: FieldConfig[];
  guide?: {
    purpose: string;
    steps: string[];
  };
  idField: string;
  linkFields: Array<{ field: string; label: string }>;
  statusField?: string;
  titleField: string;
  views: ViewConfig[];
};

export type RelatedRecords = Partial<Record<EntityKey, EntityRecord[]>>;

export const entityLabels: Record<EntityKey, { label: string; singular: string; path: string }> = {
  clients: { label: 'Clientes', path: '/clients', singular: 'Cliente' },
  contacts: { label: 'Contactos', path: '/contacts', singular: 'Contacto' },
  contracts: { label: 'Contratos', path: '/contracts', singular: 'Contrato' },
  ideas: { label: 'Ideas', path: '/ideas', singular: 'Idea' },
  invoices: { label: 'Facturas', path: '/invoices', singular: 'Factura' },
  learnings: { label: 'Aprendizajes', path: '/learnings', singular: 'Aprendizaje' },
  milestones: { label: 'Hitos', path: '/projects', singular: 'Hito' },
  needs: { label: 'Necesidades', path: '/needs', singular: 'Necesidad' },
  opportunities: {
    label: 'Oportunidades',
    path: '/opportunities',
    singular: 'Oportunidad'
  },
  payments: { label: 'Pagos', path: '/payments', singular: 'Pago' },
  projects: { label: 'Proyectos', path: '/projects', singular: 'Proyecto' },
  proposals: { label: 'Propuestas', path: '/proposals', singular: 'Propuesta' },
  research: { label: 'Investigaciones', path: '/research', singular: 'Investigación' },
  results: { label: 'Resultados', path: '/results', singular: 'Resultado' },
  tasks: { label: 'Tareas', path: '/tasks', singular: 'Tarea' },
  trainings: { label: 'Entrenamientos', path: '/trainings', singular: 'Entrenamiento' },
  validations: { label: 'Validaciones', path: '/validations', singular: 'Validación' }
};

export const archiveStates: Partial<Record<EntityKey, string>> = {
  clients: 'inactivo',
  contracts: 'cancelado',
  ideas: 'archivada',
  invoices: 'cancelada',
  milestones: 'cancelado',
  needs: 'descartada',
  opportunities: 'pausada',
  projects: 'cancelado',
  proposals: 'rechazada',
  research: 'archivada',
  tasks: 'cancelada',
  trainings: 'descartado'
};

export const entityIcons: Record<EntityKey, typeof FilePlus2> = {
  clients: UsersRound,
  contacts: Contact,
  contracts: ScrollText,
  ideas: Lightbulb,
  invoices: ReceiptText,
  learnings: GraduationCap,
  milestones: Milestone,
  needs: CircleAlert,
  opportunities: BriefcaseBusiness,
  payments: Banknote,
  projects: SquareKanban,
  proposals: FileSignature,
  research: FlaskConical,
  results: Trophy,
  tasks: ListChecks,
  trainings: BookOpenCheck,
  validations: CheckCheck
};

export const numberFieldNames = new Set([
  'costo',
  'dinero_potencial',
  'duracion_horas',
  'esfuerzo',
  'impacto',
  'precio',
  'probabilidad',
  'score_prioridad',
  'urgencia',
  'valor',
  'valor_estimado',
  'valor_facturable',
  'valor_pagado'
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

  return config.statusField ? record[config.statusField] : undefined;
}

export function entityRecordPath(entity: EntityKey, record: EntityRecord) {
  const id = entityRecordId(record, entity);

  return id ? `${entityLabels[entity].path}/${id}` : entityLabels[entity].path;
}

export const entityEmptyCopy: Record<EntityKey, { hint: string; title: string }> = {
  clients: {
    hint: 'Registra tu primer cliente para conectar proyectos, facturas y su ficha 360.',
    title: 'Aún no hay clientes'
  },
  contacts: {
    hint: 'Guarda las personas clave de cada cliente con su rol e influencia.',
    title: 'Aún no hay contactos'
  },
  contracts: {
    hint: 'Formaliza acuerdos con vigencia, condiciones de pago y su doc generado.',
    title: 'Aún no hay contratos'
  },
  ideas: {
    hint: 'Captura ideas para priorizarlas y convertirlas en proyectos u oportunidades.',
    title: 'Aún no hay ideas'
  },
  invoices: {
    hint: 'Emite y controla cobros: por facturar, pagadas y vencidas.',
    title: 'Aún no hay facturas'
  },
  learnings: {
    hint: 'Captura qué funcionó y qué no al cerrar proyectos e ideas.',
    title: 'Aún no hay aprendizajes'
  },
  milestones: {
    hint: 'Compromete entregas con fecha y monto dentro de cada proyecto.',
    title: 'Aún no hay hitos'
  },
  needs: {
    hint: 'Registra dolores detectados antes de convertirlos en ideas u oportunidades.',
    title: 'Aún no hay necesidades'
  },
  opportunities: {
    hint: 'Arranca el pipeline comercial con valor estimado, probabilidad y etapa.',
    title: 'Aún no hay oportunidades'
  },
  payments: {
    hint: 'Registra abonos y pagos aplicados a cada factura.',
    title: 'Aún no hay pagos'
  },
  projects: {
    hint: 'Crea un proyecto para gestionar tareas, hitos y facturación en un solo lugar.',
    title: 'Aún no hay proyectos'
  },
  proposals: {
    hint: 'Crea propuestas con alcance y precio, y genera su doc con un clic.',
    title: 'Aún no hay propuestas'
  },
  research: {
    hint: 'Documenta hallazgos y conclusiones ligados a ideas, clientes o proyectos.',
    title: 'Aún no hay investigaciones'
  },
  results: {
    hint: 'Mide lo entregado: valor esperado contra valor real por proyecto o cliente.',
    title: 'Aún no hay resultados'
  },
  tasks: {
    hint: 'Divide los proyectos en tareas con prioridad y fecha de vencimiento.',
    title: 'Aún no hay tareas'
  },
  trainings: {
    hint: 'Define qué quieres aprender, para qué, cuándo y cuánto estás dispuesto a invertir.',
    title: 'Aún no hay entrenamientos'
  },
  validations: {
    hint: 'Registra hipótesis con método y resultado para decidir con evidencia.',
    title: 'Aún no hay validaciones'
  }
};

export function sameId(record: EntityRecord, field: string, value: unknown) {
  const target = String(value ?? '').trim();

  return target.length > 0 && String(record[field] ?? '').trim() === target;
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
  record: EntityRecord,
  field: FieldConfig,
  value: unknown,
  relatedRecords: RelatedRecords
) {
  const dynamicRelation = field.relationBy?.map[String(record[field.relationBy.sourceField] ?? '')];
  const relation = field.relation ?? dynamicRelation;

  if (!relation || !hasValue(value)) {
    return '';
  }

  const relatedRecord = findRelatedRecord(relatedRecords, relation, value);

  if (!relatedRecord) {
    return String(value ?? '');
  }

  return `${recordTitle(relatedRecord, relationConfigs[relation].entity)} · ${value}`;
}

export function formatFieldValue(
  record: EntityRecord,
  field: FieldConfig,
  relatedRecords: RelatedRecords
) {
  const value = record[field.name];

  if (field.relation || field.relationBy) {
    return formatRelationValue(record, field, value, relatedRecords) || 'Sin dato';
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
