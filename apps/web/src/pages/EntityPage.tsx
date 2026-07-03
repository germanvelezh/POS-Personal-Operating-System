import {
  AlertTriangle,
  ArrowUpRight,
  BriefcaseBusiness,
  CircleDollarSign,
  ExternalLink,
  FilePlus2,
  Files,
  FlagTriangleRight,
  FolderPlus,
  Lightbulb,
  ListChecks,
  Loader2,
  Pencil,
  Plus,
  ReceiptText,
  Repeat2,
  Save,
  Search,
  SquareKanban,
  Trash2,
  UsersRound,
  X
} from 'lucide-react';
import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import type { NavItem } from '../app/navigation';
import {
  CloseProjectDialog,
  type CloseProjectPayload
} from '../components/entity/CloseProjectDialog';
import { Badge, type BadgeTone } from '../components/ui/Badge';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import {
  createEntityRecord,
  deleteEntityRecord,
  fetchEntityRecords,
  updateEntityRecord,
  type EntityKey,
  type EntityRecord
} from '../services/entities';
import {
  runWorkspaceAction,
  type WorkspaceAction
} from '../services/workspace';

type FieldType = 'date' | 'email' | 'number' | 'select' | 'tel' | 'text' | 'textarea' | 'url';
type RelationKey = 'clients' | 'projects';

type FieldConfig = {
  label: string;
  name: string;
  options?: Array<{ label: string; value: string }>;
  relation?: RelationKey;
  required?: boolean;
  type?: FieldType;
};

type ColumnConfig = {
  field: string;
  label: string;
  tone?: boolean;
  type?: 'currency' | 'date' | 'link' | 'number' | 'text';
};

type ViewConfig = {
  label: string;
  status?: string;
};

type EntityPageConfig = {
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

type WorkspaceActionConfig = {
  action: WorkspaceAction;
  icon: typeof FilePlus2;
  label: string;
};

type EntityPageProps = {
  entity: EntityKey;
  route: NavItem;
};

type RelationConfig = {
  allowedStatuses: string[];
  entity: EntityKey;
  idField: string;
  titleField: string;
};

type RelatedRecords = Partial<Record<EntityKey, EntityRecord[]>>;

type ConnectionGroup = {
  description: string;
  emptyText: string;
  entity: EntityKey;
  label: string;
  records: EntityRecord[];
};

type DocumentLink = {
  label: string;
  source: string;
  url: string;
};

const relationConfigs: Record<RelationKey, RelationConfig> = {
  clients: {
    allowedStatuses: ['activo', 'prospecto'],
    entity: 'clients',
    idField: 'cliente_id',
    titleField: 'nombre'
  },
  projects: {
    allowedStatuses: ['activo', 'planeado', 'bloqueado', 'en_revision', 'en_pausa'],
    entity: 'projects',
    idField: 'proyecto_id',
    titleField: 'titulo'
  }
};

const statusOptions = {
  clients: [
    { label: 'Prospecto', value: 'prospecto' },
    { label: 'Activo', value: 'activo' },
    { label: 'Inactivo', value: 'inactivo' }
  ],
  ideas: [
    { label: 'Capturada', value: 'capturada' },
    { label: 'En revisión', value: 'en_revision' },
    { label: 'En investigación', value: 'en_investigacion' },
    { label: 'En validación', value: 'en_validacion' },
    { label: 'Priorizada', value: 'priorizada' },
    { label: 'Aprobada', value: 'aprobada' },
    { label: 'Convertida proyecto', value: 'convertida_proyecto' },
    { label: 'Convertida oportunidad', value: 'convertida_oportunidad' },
    { label: 'Descartada', value: 'descartada' },
    { label: 'Archivada', value: 'archivada' }
  ],
  projects: [
    { label: 'Planeado', value: 'planeado' },
    { label: 'Activo', value: 'activo' },
    { label: 'En pausa', value: 'en_pausa' },
    { label: 'Bloqueado', value: 'bloqueado' },
    { label: 'En revisión', value: 'en_revision' },
    { label: 'Cerrado', value: 'cerrado' },
    { label: 'Cancelado', value: 'cancelado' }
  ],
  tasks: [
    { label: 'Backlog', value: 'backlog' },
    { label: 'Pendiente', value: 'pendiente' },
    { label: 'En progreso', value: 'en_progreso' },
    { label: 'Bloqueada', value: 'bloqueada' },
    { label: 'En revisión', value: 'en_revision' },
    { label: 'Terminada', value: 'terminada' },
    { label: 'Cancelada', value: 'cancelada' }
  ],
  opportunities: [
    { label: 'Nueva', value: 'nueva' },
    { label: 'Calificada', value: 'calificada' },
    { label: 'En descubrimiento', value: 'en_descubrimiento' },
    { label: 'Propuesta pendiente', value: 'propuesta_pendiente' },
    { label: 'Propuesta enviada', value: 'propuesta_enviada' },
    { label: 'Negociación', value: 'negociacion' },
    { label: 'Ganada', value: 'ganada' },
    { label: 'Perdida', value: 'perdida' },
    { label: 'Pausada', value: 'pausada' }
  ],
  invoices: [
    { label: 'Por facturar', value: 'por_facturar' },
    { label: 'Borrador', value: 'borrador' },
    { label: 'Facturada', value: 'facturada' },
    { label: 'Pagada parcialmente', value: 'pagada_parcialmente' },
    { label: 'Pagada', value: 'pagada' },
    { label: 'Vencida', value: 'vencida' },
    { label: 'Cancelada', value: 'cancelada' }
  ]
} satisfies Record<EntityKey, Array<{ label: string; value: string }>>;

const entityPageConfigs: Record<EntityKey, EntityPageConfig> = {
  clients: {
    columns: [
      { field: 'nombre', label: 'Cliente' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'proxima_accion', label: 'Próxima acción' },
      { field: 'drive_folder_url', label: 'Drive', type: 'link' }
    ],
    defaultValues: {
      estado: 'prospecto',
      naturaleza: 'empresa',
      tipo_cliente: 'externo'
    },
    entity: 'clients',
    fields: [
      { label: 'Nombre', name: 'nombre', required: true },
      {
        label: 'Estado',
        name: 'estado',
        options: statusOptions.clients,
        required: true,
        type: 'select'
      },
      {
        label: 'Tipo de cliente',
        name: 'tipo_cliente',
        options: [
          { label: 'Externo', value: 'externo' },
          { label: 'Interno', value: 'interno' }
        ],
        required: true,
        type: 'select'
      },
      {
        label: 'Naturaleza',
        name: 'naturaleza',
        options: [
          { label: 'Empresa', value: 'empresa' },
          { label: 'Persona', value: 'persona' }
        ],
        required: true,
        type: 'select'
      },
      { label: 'Email principal', name: 'email_principal', type: 'email' },
      { label: 'Celular principal', name: 'celular_principal', type: 'tel' },
      { label: 'Próxima acción', name: 'proxima_accion' },
      { label: 'Notas', name: 'notas', type: 'textarea' }
    ],
    idField: 'cliente_id',
    linkFields: [{ field: 'drive_folder_url', label: 'Carpeta Drive' }],
    statusField: 'estado',
    titleField: 'nombre',
    views: [
      { label: 'Todos' },
      { label: 'Prospectos', status: 'prospecto' },
      { label: 'Activos', status: 'activo' },
      { label: 'Inactivos', status: 'inactivo' }
    ]
  },
  ideas: {
    columns: [
      { field: 'titulo', label: 'Idea' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'score_prioridad', label: 'Score', type: 'number' },
      { field: 'proxima_accion', label: 'Próxima acción' },
      { field: 'doc_url', label: 'Doc', type: 'link' }
    ],
    defaultValues: {
      estado: 'capturada',
      origen: 'idea_suelta',
      tipo: 'otro'
    },
    entity: 'ideas',
    fields: [
      { label: 'Título', name: 'titulo', required: true },
      { label: 'Descripción', name: 'descripcion', required: true, type: 'textarea' },
      {
        label: 'Estado',
        name: 'estado',
        options: statusOptions.ideas,
        required: true,
        type: 'select'
      },
      {
        label: 'Tipo',
        name: 'tipo',
        options: [
          { label: 'Nuevo producto', value: 'nuevo_producto' },
          { label: 'Nuevo servicio', value: 'nuevo_servicio' },
          { label: 'Mejora interna', value: 'mejora_interna' },
          { label: 'Automatización', value: 'automatizacion' },
          { label: 'Nueva línea negocio', value: 'nueva_linea_negocio' },
          { label: 'Upsell', value: 'upsell' },
          { label: 'Cross sell', value: 'cross_sell' },
          { label: 'Investigación mercado', value: 'investigacion_mercado' },
          { label: 'Mejora proceso', value: 'mejora_proceso' },
          { label: 'Contenido', value: 'contenido' },
          { label: 'Alianza', value: 'alianza' },
          { label: 'Tecnología', value: 'tecnologia' },
          { label: 'Reducción costos', value: 'reduccion_costos' },
          { label: 'Otro', value: 'otro' }
        ],
        required: true,
        type: 'select'
      },
      { label: 'Cliente', name: 'cliente_id', relation: 'clients', type: 'select' },
      { label: 'Impacto', name: 'impacto', type: 'number' },
      { label: 'Dinero potencial', name: 'dinero_potencial', type: 'number' },
      { label: 'Urgencia', name: 'urgencia', type: 'number' },
      { label: 'Esfuerzo', name: 'esfuerzo', type: 'number' },
      { label: 'Próxima acción', name: 'proxima_accion' },
      { label: 'Comentarios', name: 'comentarios', type: 'textarea' }
    ],
    idField: 'idea_id',
    linkFields: [
      { field: 'doc_url', label: 'Brief Docs' },
      { field: 'drive_folder_id', label: 'Carpeta Drive' }
    ],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todas' },
      { label: 'Capturadas', status: 'capturada' },
      { label: 'En revisión', status: 'en_revision' },
      { label: 'En investigación', status: 'en_investigacion' },
      { label: 'En validación', status: 'en_validacion' },
      { label: 'Priorizadas', status: 'priorizada' },
      { label: 'Aprobadas', status: 'aprobada' },
      { label: 'Convertidas', status: 'convertida_proyecto' },
      { label: 'Descartadas', status: 'descartada' }
    ]
  },
  projects: {
    columns: [
      { field: 'titulo', label: 'Proyecto' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'semaforo', label: 'Semáforo', tone: true },
      { field: 'proxima_accion', label: 'Próxima acción' },
      { field: 'drive_folder_url', label: 'Drive', type: 'link' }
    ],
    defaultValues: {
      estado: 'planeado',
      origen: 'otro',
      responsable: 'Germán',
      semaforo: 'verde',
      tipo: 'interno'
    },
    entity: 'projects',
    fields: [
      { label: 'Título', name: 'titulo', required: true },
      { label: 'Descripción', name: 'descripcion', type: 'textarea' },
      {
        label: 'Estado',
        name: 'estado',
        options: statusOptions.projects,
        required: true,
        type: 'select'
      },
      {
        label: 'Semáforo',
        name: 'semaforo',
        options: [
          { label: 'Verde', value: 'verde' },
          { label: 'Amarillo', value: 'amarillo' },
          { label: 'Rojo', value: 'rojo' }
        ],
        required: true,
        type: 'select'
      },
      { label: 'Cliente', name: 'cliente_id', relation: 'clients', type: 'select' },
      { label: 'Responsable', name: 'responsable', required: true },
      { label: 'Objetivo', name: 'objetivo', type: 'textarea' },
      { label: 'Próxima acción', name: 'proxima_accion' }
    ],
    idField: 'proyecto_id',
    linkFields: [
      { field: 'drive_folder_url', label: 'Carpeta Drive' },
      { field: 'doc_brief_url', label: 'Brief Docs' }
    ],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todos' },
      { label: 'Activos', status: 'activo' },
      { label: 'Planeados', status: 'planeado' },
      { label: 'Bloqueados', status: 'bloqueado' },
      { label: 'En revisión', status: 'en_revision' },
      { label: 'Cerrados', status: 'cerrado' },
      { label: 'Cancelados', status: 'cancelado' }
    ]
  },
  tasks: {
    columns: [
      { field: 'titulo', label: 'Tarea' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'prioridad', label: 'Prioridad', tone: true },
      { field: 'fecha_vencimiento', label: 'Vence', type: 'date' },
      { field: 'proyecto_id', label: 'Proyecto' }
    ],
    defaultValues: {
      estado: 'pendiente',
      prioridad: 'media',
      responsable: 'Germán',
      tipo: 'tarea'
    },
    entity: 'tasks',
    fields: [
      { label: 'Título', name: 'titulo', required: true },
      { label: 'Proyecto', name: 'proyecto_id', relation: 'projects', required: true, type: 'select' },
      {
        label: 'Estado',
        name: 'estado',
        options: statusOptions.tasks,
        required: true,
        type: 'select'
      },
      {
        label: 'Prioridad',
        name: 'prioridad',
        options: [
          { label: 'Baja', value: 'baja' },
          { label: 'Media', value: 'media' },
          { label: 'Alta', value: 'alta' },
          { label: 'Crítica', value: 'critica' }
        ],
        required: true,
        type: 'select'
      },
      { label: 'Responsable', name: 'responsable', required: true },
      { label: 'Fecha vencimiento', name: 'fecha_vencimiento', type: 'date' },
      { label: 'Descripción', name: 'descripcion', type: 'textarea' },
      { label: 'Próxima acción', name: 'proxima_accion' }
    ],
    idField: 'tarea_id',
    linkFields: [],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todas' },
      { label: 'Pendientes', status: 'pendiente' },
      { label: 'En progreso', status: 'en_progreso' },
      { label: 'Bloqueadas', status: 'bloqueada' },
      { label: 'En revisión', status: 'en_revision' },
      { label: 'Terminadas', status: 'terminada' }
    ]
  },
  opportunities: {
    columns: [
      { field: 'titulo', label: 'Oportunidad' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'valor_estimado', label: 'Valor', type: 'currency' },
      { field: 'probabilidad', label: 'Prob.', type: 'number' },
      { field: 'proxima_accion', label: 'Próxima acción' }
    ],
    defaultValues: {
      estado: 'nueva',
      moneda: 'COP',
      origen: 'lead'
    },
    entity: 'opportunities',
    fields: [
      { label: 'Título', name: 'titulo', required: true },
      { label: 'Cliente', name: 'cliente_id', relation: 'clients', required: true, type: 'select' },
      {
        label: 'Estado',
        name: 'estado',
        options: statusOptions.opportunities,
        required: true,
        type: 'select'
      },
      { label: 'Valor estimado', name: 'valor_estimado', type: 'number' },
      { label: 'Probabilidad', name: 'probabilidad', type: 'number' },
      { label: 'Descripción', name: 'descripcion', type: 'textarea' },
      { label: 'Próxima acción', name: 'proxima_accion' }
    ],
    idField: 'oportunidad_id',
    linkFields: [],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Pipeline' },
      { label: 'Nuevas', status: 'nueva' },
      { label: 'Calificadas', status: 'calificada' },
      { label: 'Descubrimiento', status: 'en_descubrimiento' },
      { label: 'Propuesta enviada', status: 'propuesta_enviada' },
      { label: 'Negociación', status: 'negociacion' },
      { label: 'Ganadas', status: 'ganada' },
      { label: 'Perdidas', status: 'perdida' }
    ]
  },
  invoices: {
    columns: [
      { field: 'concepto', label: 'Factura' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'valor', label: 'Valor', type: 'currency' },
      { field: 'fecha_vencimiento', label: 'Vence', type: 'date' },
      { field: 'doc_url', label: 'Doc', type: 'link' }
    ],
    defaultValues: {
      estado: 'por_facturar',
      modalidad: 'proyecto_cerrado',
      moneda: 'COP'
    },
    entity: 'invoices',
    fields: [
      { label: 'Concepto', name: 'concepto', required: true },
      { label: 'Cliente', name: 'cliente_id', relation: 'clients', required: true, type: 'select' },
      { label: 'Valor', name: 'valor', required: true, type: 'number' },
      {
        label: 'Estado',
        name: 'estado',
        options: statusOptions.invoices,
        required: true,
        type: 'select'
      },
      { label: 'Fecha vencimiento', name: 'fecha_vencimiento', type: 'date' },
      { label: 'Doc URL', name: 'doc_url', type: 'url' }
    ],
    idField: 'factura_id',
    linkFields: [
      { field: 'doc_url', label: 'Factura Docs' },
      { field: 'soporte_pago_url', label: 'Soporte pago' }
    ],
    statusField: 'estado',
    titleField: 'concepto',
    views: [
      { label: 'Todas' },
      { label: 'Por facturar', status: 'por_facturar' },
      { label: 'Borradores', status: 'borrador' },
      { label: 'Facturadas', status: 'facturada' },
      { label: 'Vencidas', status: 'vencida' },
      { label: 'Parciales', status: 'pagada_parcialmente' },
      { label: 'Pagadas', status: 'pagada' }
    ]
  }
};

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

const archiveStates: Record<EntityKey, string> = {
  clients: 'inactivo',
  ideas: 'archivada',
  invoices: 'cancelada',
  opportunities: 'pausada',
  projects: 'cancelado',
  tasks: 'cancelada'
};

const entityIcons: Record<EntityKey, typeof FilePlus2> = {
  clients: UsersRound,
  ideas: Lightbulb,
  invoices: ReceiptText,
  opportunities: BriefcaseBusiness,
  projects: SquareKanban,
  tasks: ListChecks
};

const relationLoadKeys: Record<EntityKey, EntityKey[]> = {
  clients: ['projects', 'ideas', 'opportunities', 'invoices', 'tasks'],
  ideas: ['clients', 'projects', 'opportunities', 'tasks'],
  invoices: ['clients', 'projects', 'opportunities'],
  opportunities: ['clients', 'projects', 'ideas', 'invoices'],
  projects: ['clients', 'tasks', 'ideas', 'opportunities', 'invoices'],
  tasks: ['projects', 'clients']
};

const taskBoardColumns = [
  { label: 'Backlog', value: 'backlog' },
  { label: 'Pendiente', value: 'pendiente' },
  { label: 'En progreso', value: 'en_progreso' },
  { label: 'Bloqueada', value: 'bloqueada' },
  { label: 'En revisión', value: 'en_revision' },
  { label: 'Terminada', value: 'terminada' }
];

const numberFieldNames = new Set([
  'dinero_potencial',
  'esfuerzo',
  'impacto',
  'probabilidad',
  'score_prioridad',
  'urgencia',
  'valor',
  'valor_estimado'
]);

function humanize(value: unknown) {
  const text = String(value ?? '').trim();

  if (!text) {
    return 'Sin dato';
  }

  return text
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

function getStatusTone(value: unknown): BadgeTone {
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

function formatCellValue(record: EntityRecord, column: ColumnConfig) {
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

function recordId(record: EntityRecord, config: EntityPageConfig) {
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

function recordStatus(record: EntityRecord, entity: EntityKey) {
  const config = entityPageConfigs[entity];

  return record[config.statusField];
}

export function entityRecordPath(entity: EntityKey, record: EntityRecord) {
  const id = entityRecordId(record, entity);

  return id ? `${entityLabels[entity].path}/${id}` : entityLabels[entity].path;
}

function sameId(record: EntityRecord, field: string, value: unknown) {
  return String(record[field] ?? '') === String(value ?? '');
}

function hasValue(value: unknown) {
  return String(value ?? '').trim().length > 0;
}

function isOpenTask(record: EntityRecord) {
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

function formatFieldValue(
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

function getConnectionGroup(
  entity: EntityKey,
  records: EntityRecord[],
  description: string,
  emptyText: string
): ConnectionGroup {
  return {
    description,
    emptyText,
    entity,
    label: entityLabels[entity].label,
    records
  };
}

function clientConnectionGroups(record: EntityRecord, relatedRecords: RelatedRecords) {
  const clientId = record.cliente_id;
  const projects = (relatedRecords.projects ?? []).filter((project) =>
    sameId(project, 'cliente_id', clientId)
  );
  const projectIds = new Set(projects.map((project) => String(project.proyecto_id ?? '')));
  const ideas = (relatedRecords.ideas ?? []).filter((idea) =>
    sameId(idea, 'cliente_id', clientId)
  );
  const opportunities = (relatedRecords.opportunities ?? []).filter((opportunity) =>
    sameId(opportunity, 'cliente_id', clientId)
  );
  const invoices = (relatedRecords.invoices ?? []).filter((invoice) =>
    sameId(invoice, 'cliente_id', clientId)
  );
  const tasks = (relatedRecords.tasks ?? []).filter(
    (task) =>
      isOpenTask(task) &&
      (sameId(task, 'cliente_id', clientId) ||
        projectIds.has(String(task.proyecto_id ?? '')))
  );

  return [
    getConnectionGroup(
      'projects',
      projects,
      'Proyectos activos, planeados o cerrados conectados a este cliente.',
      'Este cliente todavía no tiene proyectos conectados.'
    ),
    getConnectionGroup(
      'ideas',
      ideas,
      'Ideas nacidas desde el cliente o asociadas a su operación.',
      'Este cliente todavía no tiene ideas asociadas.'
    ),
    getConnectionGroup(
      'opportunities',
      opportunities,
      'Pipeline comercial y oportunidades vinculadas al cliente.',
      'Este cliente todavía no tiene oportunidades.'
    ),
    getConnectionGroup(
      'invoices',
      invoices,
      'Facturación, cobros y documentos económicos del cliente.',
      'Este cliente todavía no tiene facturas.'
    ),
    getConnectionGroup(
      'tasks',
      tasks,
      'Tareas abiertas de los proyectos de este cliente.',
      'No hay tareas abiertas conectadas a este cliente.'
    )
  ];
}

function projectConnectionGroups(record: EntityRecord, relatedRecords: RelatedRecords) {
  const projectId = record.proyecto_id;
  const clientId = record.cliente_id;
  const clients = (relatedRecords.clients ?? []).filter((client) =>
    sameId(client, 'cliente_id', clientId)
  );
  const tasks = (relatedRecords.tasks ?? []).filter((task) =>
    sameId(task, 'proyecto_id', projectId)
  );
  const ideas = (relatedRecords.ideas ?? []).filter(
    (idea) =>
      sameId(idea, 'proyecto_id', projectId) ||
      (sameId(idea, 'origen', 'proyecto') && sameId(idea, 'origen_id', projectId))
  );
  const opportunities = (relatedRecords.opportunities ?? []).filter(
    (opportunity) =>
      sameId(opportunity, 'proyecto_id', projectId) ||
      (sameId(opportunity, 'origen', 'proyecto') && sameId(opportunity, 'origen_id', projectId))
  );
  const invoices = (relatedRecords.invoices ?? []).filter((invoice) =>
    sameId(invoice, 'proyecto_id', projectId)
  );

  return [
    getConnectionGroup(
      'tasks',
      tasks,
      'Tablero operativo del proyecto por estado.',
      'Este proyecto todavía no tiene tareas.'
    ),
    getConnectionGroup(
      'clients',
      clients,
      'Cliente dueño del contexto comercial y operativo.',
      'No se pudo resolver el cliente conectado.'
    ),
    getConnectionGroup(
      'ideas',
      ideas,
      'Ideas de origen, mejoras o aprendizajes del proyecto.',
      'Este proyecto todavía no tiene ideas conectadas.'
    ),
    getConnectionGroup(
      'opportunities',
      opportunities,
      'Oportunidades comerciales conectadas al proyecto.',
      'Este proyecto todavía no tiene oportunidades conectadas.'
    ),
    getConnectionGroup(
      'invoices',
      invoices,
      'Facturas y cobros vinculados al proyecto.',
      'Este proyecto todavía no tiene facturas conectadas.'
    )
  ];
}

function genericConnectionGroups(entity: EntityKey, record: EntityRecord, relatedRecords: RelatedRecords) {
  const config = entityPageConfigs[entity];
  const currentId = recordId(record, config);
  const clientId = record.cliente_id;
  const projectId = record.proyecto_id;

  return relationLoadKeys[entity]
    .map((relatedEntity) => {
      const records = (relatedRecords[relatedEntity] ?? []).filter((candidate) => {
        if (relatedEntity === 'clients') {
          return sameId(candidate, 'cliente_id', clientId);
        }

        if (relatedEntity === 'projects') {
          return sameId(candidate, 'proyecto_id', projectId);
        }

        return (
          sameId(candidate, 'cliente_id', clientId) ||
          sameId(candidate, 'proyecto_id', projectId) ||
          sameId(candidate, `${config.entity.slice(0, -1)}_id`, currentId) ||
          sameId(candidate, 'origen_id', currentId)
        );
      });

      return getConnectionGroup(
        relatedEntity,
        records,
        `${entityLabels[relatedEntity].label} conectados a este registro.`,
        `No hay ${entityLabels[relatedEntity].label.toLowerCase()} conectados.`
      );
    })
    .filter((group) => group.entity !== entity);
}

function getConnectionGroups(
  entity: EntityKey,
  record: EntityRecord,
  relatedRecords: RelatedRecords
) {
  if (entity === 'clients') {
    return clientConnectionGroups(record, relatedRecords);
  }

  if (entity === 'projects') {
    return projectConnectionGroups(record, relatedRecords);
  }

  return genericConnectionGroups(entity, record, relatedRecords);
}

function collectDocumentLinks(
  config: EntityPageConfig,
  record: EntityRecord,
  groups: ConnectionGroup[]
) {
  const links: DocumentLink[] = [];

  for (const link of config.linkFields) {
    if (hasValue(record[link.field])) {
      links.push({
        label: link.label,
        source: 'Registro actual',
        url: String(record[link.field])
      });
    }
  }

  for (const group of groups) {
    const groupConfig = entityPageConfigs[group.entity];

    for (const relatedRecord of group.records) {
      for (const link of groupConfig.linkFields) {
        if (hasValue(relatedRecord[link.field])) {
          links.push({
            label: `${link.label} · ${recordTitle(relatedRecord, group.entity)}`,
            source: entityLabels[group.entity].singular,
            url: String(relatedRecord[link.field])
          });
        }
      }
    }
  }

  return links;
}

function createInitialForm(config: EntityPageConfig, record?: EntityRecord) {
  const next: Record<string, string> = {};

  for (const field of config.fields) {
    const value = record?.[field.name] ?? config.defaultValues[field.name] ?? '';
    next[field.name] = String(value ?? '');
  }

  return next;
}

function buildPayload(config: EntityPageConfig, values: Record<string, string>) {
  const payload: EntityRecord = {};

  for (const field of config.fields) {
    const rawValue = values[field.name]?.trim() ?? '';

    if (!rawValue && !field.required) {
      continue;
    }

    payload[field.name] = numberFieldNames.has(field.name) && rawValue ? Number(rawValue) : rawValue;
  }

  return payload;
}

function filterRecords(
  records: EntityRecord[],
  config: EntityPageConfig,
  search: string,
  status?: string
) {
  const normalizedSearch = search.trim().toLowerCase();

  return records.filter((record) => {
    const matchesStatus = !status || record[config.statusField] === status;
    const searchable = [
      record[config.titleField],
      record.proxima_accion,
      record.descripcion,
      record.notas,
      record.cliente_id,
      record.proyecto_id
    ]
      .map((value) => String(value ?? '').toLowerCase())
      .join(' ');

    return matchesStatus && (!normalizedSearch || searchable.includes(normalizedSearch));
  });
}

function getWorkspaceActions(entity: EntityKey, record: EntityRecord): WorkspaceActionConfig[] {
  if (entity === 'clients') {
    return [
      {
        action: 'create_client_folder',
        icon: FolderPlus,
        label: record.drive_folder_url ? 'Actualizar carpeta Drive' : 'Crear carpeta Drive'
      }
    ];
  }

  if (entity === 'ideas') {
    return [
      {
        action: 'generate_idea_brief',
        icon: FilePlus2,
        label: 'Generar brief'
      }
    ];
  }

  if (entity === 'projects') {
    return [
      {
        action: 'create_project_structure',
        icon: FolderPlus,
        label: record.drive_folder_url ? 'Actualizar estructura Drive' : 'Crear estructura Drive'
      },
      {
        action: 'generate_project_brief',
        icon: FilePlus2,
        label: 'Generar brief'
      }
    ];
  }

  if (entity === 'invoices') {
    return [
      {
        action: 'generate_invoice',
        icon: FilePlus2,
        label: 'Generar factura'
      }
    ];
  }

  return [];
}

type ConversionActionConfig = {
  action: WorkspaceAction;
  label: string;
  icon: typeof FilePlus2;
  kind: 'confirm' | 'close-project';
  confirmTitle: string;
  confirmDescription: string;
  primary?: boolean;
};

const ideaClosedStates = ['convertida_proyecto', 'convertida_oportunidad', 'descartada', 'archivada'];

function getConversionActions(entity: EntityKey, record: EntityRecord): ConversionActionConfig[] {
  if (entity === 'ideas') {
    const status = String(record.estado ?? '').toLowerCase();

    if (ideaClosedStates.includes(status)) {
      return [];
    }

    const title = recordTitle(record, 'ideas');

    return [
      {
        action: 'convert_idea_to_project',
        confirmDescription: `Se creará un proyecto a partir de "${title}" con su cliente y trazabilidad de origen. La idea quedará como convertida.`,
        confirmTitle: 'Convertir idea en proyecto',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en proyecto'
      },
      {
        action: 'convert_idea_to_opportunity',
        confirmDescription: `Se creará una oportunidad comercial a partir de "${title}" con su cliente y trazabilidad de origen. La idea quedará como convertida.`,
        confirmTitle: 'Convertir idea en oportunidad',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en oportunidad'
      }
    ];
  }

  if (entity === 'opportunities') {
    const status = String(record.estado ?? '').toLowerCase();
    const hasProject = String(record.proyecto_id ?? '').trim().length > 0;

    if (status === 'ganada' && !hasProject) {
      return [
        {
          action: 'create_project_from_opportunity',
          confirmDescription: `Se creará el proyecto de entrega para "${recordTitle(record, 'opportunities')}" heredando cliente y modalidad de facturación.`,
          confirmTitle: 'Crear proyecto desde oportunidad',
          icon: BriefcaseBusiness,
          kind: 'confirm',
          label: 'Crear proyecto',
          primary: true
        }
      ];
    }

    return [];
  }

  if (entity === 'projects') {
    const status = String(record.estado ?? '').toLowerCase();

    if (status === 'cerrado' || status === 'cancelado') {
      return [];
    }

    return [
      {
        action: 'close_project',
        confirmDescription: '',
        confirmTitle: 'Cerrar proyecto',
        icon: FlagTriangleRight,
        kind: 'close-project',
        label: 'Cerrar proyecto'
      }
    ];
  }

  return [];
}

function buildRelationOptions(relation: RelationKey, records: EntityRecord[]) {
  const relationConfig = relationConfigs[relation];

  return records
    .filter((record) => {
      const status = String(record.estado ?? '').toLowerCase();

      return relationConfig.allowedStatuses.includes(status);
    })
    .filter((record) => record[relationConfig.idField])
    .map((record) => {
      const value = String(record[relationConfig.idField]);
      const title = String(record[relationConfig.titleField] ?? '').trim();

      return {
        label: title || value,
        value
      };
    });
}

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
      <label className="entity-field" htmlFor={id}>
        <span>{field.label}</span>
        <select
          aria-required={field.required}
          id={id}
          onChange={(event) => onChange(field.name, event.target.value)}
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
          rows={4}
          value={value}
        />
      </label>
    );
  }

  return (
    <label className="entity-field" htmlFor={id}>
      <span>{field.label}</span>
      <input
        aria-required={field.required}
        id={id}
        inputMode={field.type === 'number' ? 'decimal' : undefined}
        onChange={(event) => onChange(field.name, event.target.value)}
        type={field.type ?? 'text'}
        value={value}
      />
    </label>
  );
}

function EntityFactGrid({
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

function EntityDocumentLinks({ links }: { links: DocumentLink[] }) {
  if (links.length === 0) {
    return null;
  }

  return (
    <div className="entity-document-links">
      {links.map((link) => (
        <a
          className="entity-link-card"
          href={link.url}
          key={`${link.source}-${link.label}-${link.url}`}
          rel="noreferrer"
          target="_blank"
        >
          <span>
            <strong>{link.label}</strong>
            <small>{link.source}</small>
          </span>
          <ExternalLink aria-hidden="true" size={14} />
        </a>
      ))}
    </div>
  );
}

function ConnectionList({
  group,
  onOpenRecord
}: {
  group: ConnectionGroup;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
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

                <button
                  className="connection-open-button"
                  onClick={() => onOpenRecord(group.entity, record)}
                  type="button"
                >
                  Abrir {entityLabels[group.entity].singular.toLowerCase()}
                  <ArrowUpRight aria-hidden="true" size={14} />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ProjectTaskBoard({
  group,
  onOpenRecord
}: {
  group: ConnectionGroup;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
}) {
  return (
    <section className="connection-section">
      <div className="connection-section-header">
        <div className="connection-section-title">
          <span className="connection-section-icon">
            <SquareKanban aria-hidden="true" size={16} />
          </span>
          <div>
            <h3>Tablero de tareas</h3>
            <p>Gestión operativa por estado, prioridad y vencimiento.</p>
          </div>
        </div>
        <Badge tone="neutral">{group.records.length}</Badge>
      </div>

      <div className="project-task-board">
        {taskBoardColumns.map((column) => {
          const tasks = group.records.filter((task) => task.estado === column.value);

          return (
            <section className="task-board-column" key={column.value}>
              <div className="task-board-column-header">
                <h4>{column.label}</h4>
                <span>{tasks.length}</span>
              </div>

              {tasks.length === 0 ? (
                <div className="task-board-empty">Sin tareas</div>
              ) : (
                tasks.map((task) => (
                  <article className="task-board-card" key={entityRecordId(task, 'tasks')}>
                    <div className="task-board-card-top">
                      <Badge tone={getStatusTone(task.prioridad)}>{humanize(task.prioridad)}</Badge>
                      {task.fecha_vencimiento ? (
                        <time>{String(task.fecha_vencimiento).slice(0, 10)}</time>
                      ) : null}
                    </div>
                    <strong>{recordTitle(task, 'tasks')}</strong>
                    {task.proxima_accion ? <p>{String(task.proxima_accion)}</p> : null}
                    <button
                      className="connection-open-button"
                      onClick={() => onOpenRecord('tasks', task)}
                      type="button"
                    >
                      Abrir tarea
                      <ArrowUpRight aria-hidden="true" size={14} />
                    </button>
                  </article>
                ))
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}

function DocumentsSection({ links }: { links: DocumentLink[] }) {
  return (
    <section className="connection-section">
      <div className="connection-section-header">
        <div className="connection-section-title">
          <span className="connection-section-icon">
            <Files aria-hidden="true" size={16} />
          </span>
          <div>
            <h3>Documentos</h3>
            <p>Drive, briefs, facturas y soportes conectados.</p>
          </div>
        </div>
        <Badge tone="neutral">{links.length}</Badge>
      </div>
      {links.length === 0 ? (
        <div className="connection-empty">Todavía no hay documentos conectados.</div>
      ) : (
        <EntityDocumentLinks links={links} />
      )}
    </section>
  );
}

function EntityWorkspace({
  config,
  entity,
  onConvert,
  onDelete,
  onEdit,
  onOpenRecord,
  onWorkspaceAction,
  record,
  relatedLoading,
  relatedRecords,
  saving,
  workspaceAction,
  workspaceMessage
}: {
  config: EntityPageConfig;
  entity: EntityKey;
  onConvert: (item: ConversionActionConfig) => void;
  onDelete: () => void;
  onEdit: (record: EntityRecord) => void;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
  onWorkspaceAction: (action: WorkspaceAction) => void;
  record: EntityRecord;
  relatedLoading: boolean;
  relatedRecords: RelatedRecords;
  saving: boolean;
  workspaceAction: WorkspaceAction | null;
  workspaceMessage: string | null;
}) {
  const currentId = recordId(record, config);
  const title = recordTitle(record, entity);
  const groups = useMemo(
    () => getConnectionGroups(entity, record, relatedRecords),
    [entity, record, relatedRecords]
  );
  const documentLinks = useMemo(
    () => collectDocumentLinks(config, record, groups),
    [config, groups, record]
  );
  const defaultSection = entity === 'projects' ? 'tasks' : 'overview';
  const [activeSection, setActiveSection] = useState(defaultSection);
  const activeGroup = groups.find((group) => group.entity === activeSection);
  const connectedClient = groups
    .find((group) => group.entity === 'clients')
    ?.records.find((client) => sameId(client, 'cliente_id', record.cliente_id));
  const totalConnected = groups.reduce((total, group) => total + group.records.length, 0);
  const workspaceTitle =
    entity === 'clients'
      ? 'Ficha 360 del cliente'
      : entity === 'projects'
        ? 'Gestión del proyecto'
        : 'Detalle conectado';
  const status = recordStatus(record, entity);
  const nextAction = String(record.proxima_accion ?? '').trim();

  useEffect(() => {
    setActiveSection(defaultSection);
  }, [currentId, defaultSection]);

  const menuItems = [
    {
      count: totalConnected,
      icon: CircleDollarSign,
      id: 'overview',
      label: 'Resumen'
    },
    ...groups.map((group) => ({
      count: group.records.length,
      icon: entityIcons[group.entity],
      id: group.entity,
      label: group.label
    })),
    {
      count: documentLinks.length,
      icon: Files,
      id: 'documents',
      label: 'Documentos'
    }
  ];

  return (
    <div className="entity-workspace">
      <div className="entity-workspace-hero">
        <div>
          <span className="entity-workspace-kicker">{workspaceTitle}</span>
          <h2>{title}</h2>
          <div className="entity-workspace-meta">
            {status ? <Badge tone={getStatusTone(status)}>{humanize(status)}</Badge> : null}
            <span>{currentId}</span>
            {connectedClient ? (
              <button
                className="entity-inline-link"
                onClick={() => onOpenRecord('clients', connectedClient)}
                type="button"
              >
                {recordTitle(connectedClient, 'clients')}
                <ArrowUpRight aria-hidden="true" size={13} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="entity-workspace-primary-actions">
          <button className="button button-secondary" onClick={() => onEdit(record)} type="button">
            <Pencil aria-hidden="true" size={14} />
            Editar
          </button>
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
          {getConversionActions(entity, record).map((item) => {
            const ActionIcon = item.icon;

            return (
              <button
                className={item.primary ? 'button button-primary' : 'button button-secondary'}
                disabled={Boolean(workspaceAction) || saving}
                key={item.action}
                onClick={() => onConvert(item)}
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
      </div>

      {nextAction ? (
        <div className="entity-next-action">
          <span>Próxima acción</span>
          <strong>{nextAction}</strong>
        </div>
      ) : null}

      <EntityFactGrid config={config} record={record} relatedRecords={relatedRecords} />
      <EntityDocumentLinks links={documentLinks} />

      {workspaceMessage ? (
        <div className="entity-success" role="status">
          {workspaceMessage}
        </div>
      ) : null}

      <div className="entity-workspace-menu" aria-label={`Menú de ${title}`}>
        {menuItems.map((item) => {
          const MenuIcon = item.icon;

          return (
            <button
              aria-pressed={activeSection === item.id}
              className={
                activeSection === item.id
                  ? 'entity-workspace-menu-item entity-workspace-menu-item-active'
                  : 'entity-workspace-menu-item'
              }
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              type="button"
            >
              <MenuIcon aria-hidden="true" size={15} />
              <span>{item.label}</span>
              <strong>{item.count}</strong>
            </button>
          );
        })}
      </div>

      {relatedLoading ? (
        <div className="entity-related-loading">
          <Loader2 aria-hidden="true" className="spin-icon" size={16} />
          Cargando relaciones
        </div>
      ) : null}

      {activeSection === 'overview' ? (
        <div className="connection-overview-grid">
          {groups.map((group) => {
            const Icon = entityIcons[group.entity];
            const firstRecord = group.records[0];

            return (
              <button
                aria-label={`Ver ${group.label}`}
                className="connection-overview-card"
                key={group.entity}
                onClick={() => setActiveSection(group.entity)}
                type="button"
              >
                <span className="connection-overview-icon">
                  <Icon aria-hidden="true" size={16} />
                </span>
                <span>
                  <strong>{group.label}</strong>
                  <small>
                    {group.records.length > 0
                      ? `${group.records.length} conectado${group.records.length === 1 ? '' : 's'}`
                      : group.emptyText}
                  </small>
                </span>
                {firstRecord ? <em>{recordTitle(firstRecord, group.entity)}</em> : null}
              </button>
            );
          })}
        </div>
      ) : activeSection === 'documents' ? (
        <DocumentsSection links={documentLinks} />
      ) : activeGroup?.entity === 'tasks' && entity === 'projects' ? (
        <ProjectTaskBoard group={activeGroup} onOpenRecord={onOpenRecord} />
      ) : activeGroup ? (
        <ConnectionList group={activeGroup} onOpenRecord={onOpenRecord} />
      ) : null}

      <button className="danger-link" disabled={saving} onClick={onDelete} type="button">
        <Trash2 aria-hidden="true" size={14} />
        Archivar
      </button>
    </div>
  );
}

export function EntityPage({ entity, route }: EntityPageProps) {
  const Icon = route.icon;
  const navigate = useNavigate();
  const { recordId: routeRecordId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const config = entityPageConfigs[entity];
  const [records, setRecords] = useState<EntityRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [activeView, setActiveView] = useState(config.views[0]?.label ?? 'Todos');
  const [selectedId, setSelectedId] = useState<string | null>(routeRecordId ?? null);
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>(() =>
    createInitialForm(config)
  );
  const [relationOptions, setRelationOptions] = useState<
    Partial<Record<RelationKey, Array<{ label: string; value: string }>>>
  >({});
  const [relatedRecords, setRelatedRecords] = useState<RelatedRecords>({});
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [workspaceAction, setWorkspaceAction] = useState<WorkspaceAction | null>(null);
  const [workspaceMessage, setWorkspaceMessage] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pendingConversion, setPendingConversion] = useState<ConversionActionConfig | null>(null);
  const [closingProject, setClosingProject] = useState(false);

  const relationKeys = useMemo(
    () =>
      Array.from(
        new Set(
          config.fields
            .map((field) => field.relation)
            .filter((relation): relation is RelationKey => Boolean(relation))
        )
      ),
    [config]
  );
  const activeStatus = config.views.find((view) => view.label === activeView)?.status;
  const filteredRecords = useMemo(
    () => filterRecords(records, config, search, activeStatus),
    [activeStatus, config, records, search]
  );
  const selectedRecord = useMemo(
    () =>
      records.find((record) => recordId(record, config) === selectedId) ??
      filteredRecords[0] ??
      null,
    [config, filteredRecords, records, selectedId]
  );
  const currentSelectedId = selectedRecord ? recordId(selectedRecord, config) : null;
  const isFocusedRecord = Boolean(
    routeRecordId && selectedRecord && currentSelectedId === routeRecordId && !formMode
  );
  const entityColumns = `minmax(180px, 1.3fr) repeat(${Math.max(
    config.columns.length - 1,
    1
  )}, minmax(110px, 0.8fr))`;

  useEffect(() => {
    let cancelled = false;

    async function loadRecords() {
      setLoading(true);
      setError(null);

      try {
        const nextRecords = await fetchEntityRecords(entity);

        if (!cancelled) {
          setRecords(nextRecords);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadRecords();

    return () => {
      cancelled = true;
    };
  }, [entity]);

  useEffect(() => {
    setRelationOptions({});

    if (relationKeys.length === 0) {
      return;
    }

    let cancelled = false;

    async function loadRelationOptions() {
      try {
        const entries = await Promise.all(
          relationKeys.map(async (relation) => {
            const relationConfig = relationConfigs[relation];
            const relationRecords = await fetchEntityRecords(relationConfig.entity);

            return [relation, buildRelationOptions(relation, relationRecords)] as const;
          })
        );

        if (!cancelled) {
          setRelationOptions(Object.fromEntries(entries));
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? `No se pudieron cargar las listas relacionadas. ${loadError.message}`
              : 'No se pudieron cargar las listas relacionadas.'
          );
        }
      }
    }

    void loadRelationOptions();

    return () => {
      cancelled = true;
    };
  }, [relationKeys]);

  useEffect(() => {
    setSelectedId(routeRecordId ?? null);
    setFormMode(null);
  }, [routeRecordId]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setFormMode('create');
      setFormValues(createInitialForm(config));
      setSelectedId(null);
      setSearchParams({}, { replace: true });
    }
  }, [config, searchParams, setSearchParams]);

  useEffect(() => {
    const keys = relationLoadKeys[entity];

    setRelatedRecords({});

    if (!currentSelectedId || formMode || keys.length === 0) {
      setRelatedLoading(false);

      return;
    }

    let cancelled = false;

    async function loadRelatedRecords() {
      setRelatedLoading(true);

      const entries = await Promise.all(
        keys.map(async (key) => {
          try {
            const nextRecords = await fetchEntityRecords(key);

            return [key, nextRecords] as const;
          } catch {
            return [key, []] as const;
          }
        })
      );

      if (!cancelled) {
        setRelatedRecords(Object.fromEntries(entries));
        setRelatedLoading(false);
      }
    }

    void loadRelatedRecords();

    return () => {
      cancelled = true;
    };
  }, [currentSelectedId, entity, formMode]);

  function openCreateForm() {
    setFormMode('create');
    setFormValues(createInitialForm(config));
    setSelectedId(null);
  }

  function openEditForm(record: EntityRecord) {
    setFormMode('edit');
    setFormValues(createInitialForm(config, record));
    setSelectedId(recordId(record, config));
  }

  function handleFieldChange(field: string, value: string) {
    setFormValues((current) => ({
      ...current,
      [field]: value
    }));
  }

  function selectRecord(record: EntityRecord) {
    const id = recordId(record, config);

    setSelectedId(id);
    setFormMode(null);
    navigate(`${route.path}/${id}`);
  }

  function openConnectedRecord(nextEntity: EntityKey, record: EntityRecord) {
    if (nextEntity === entity) {
      setSelectedId(entityRecordId(record, nextEntity));
      setFormMode(null);
    }

    navigate(entityRecordPath(nextEntity, record));
  }

  async function handleWorkspaceAction(action: WorkspaceAction) {
    if (!currentSelectedId) {
      return;
    }

    setWorkspaceAction(action);
    setWorkspaceMessage(null);
    setError(null);

    try {
      const result = await runWorkspaceAction({
        action,
        entity,
        id: currentSelectedId
      });

      if (result.record) {
        const nextId = recordId(result.record, config);

        setRecords((current) =>
          current.map((record) =>
            recordId(record, config) === nextId ? result.record as EntityRecord : record
          )
        );
        setSelectedId(nextId);
      }

      setWorkspaceMessage(result.document ? 'Documento generado' : 'Drive actualizado');
    } catch (workspaceError) {
      setError(
        workspaceError instanceof Error ? workspaceError.message : 'No se pudo ejecutar la acción.'
      );
    } finally {
      setWorkspaceAction(null);
    }
  }

  function handleConvert(item: ConversionActionConfig) {
    if (item.kind === 'close-project') {
      setClosingProject(true);

      return;
    }

    setPendingConversion(item);
  }

  async function runConversion(action: WorkspaceAction, payload?: Record<string, unknown>) {
    if (!currentSelectedId) {
      return;
    }

    setWorkspaceAction(action);
    setWorkspaceMessage(null);
    setError(null);

    try {
      const result = await runWorkspaceAction({
        action,
        entity,
        id: currentSelectedId,
        payload
      });

      if (result.record) {
        const nextId = recordId(result.record, config);

        setRecords((current) =>
          current.map((record) =>
            recordId(record, config) === nextId ? (result.record as EntityRecord) : record
          )
        );
      }

      setPendingConversion(null);
      setClosingProject(false);

      if (result.created && entityLabels[result.created.entity]) {
        navigate(entityRecordPath(result.created.entity, result.created.record));
      } else if (action === 'close_project') {
        setWorkspaceMessage('Proyecto cerrado. Resultado y aprendizaje registrados.');
      } else {
        setWorkspaceMessage('Acción completada');
      }
    } catch (conversionError) {
      setError(
        conversionError instanceof Error
          ? conversionError.message
          : 'No se pudo completar la conversión.'
      );
      setPendingConversion(null);
      setClosingProject(false);
    } finally {
      setWorkspaceAction(null);
    }
  }

  function handleRowKeyDown(event: KeyboardEvent<HTMLDivElement>, record: EntityRecord) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectRecord(record);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = buildPayload(config, formValues);
      const nextRecord =
        formMode === 'edit' && currentSelectedId
          ? await updateEntityRecord(entity, currentSelectedId, payload)
          : await createEntityRecord(entity, payload);
      const nextId = recordId(nextRecord, config);

      setRecords((current) => {
        if (formMode === 'edit') {
          return current.map((record) =>
            recordId(record, config) === nextId ? nextRecord : record
          );
        }

        return [nextRecord, ...current];
      });
      setSelectedId(nextId);
      setFormMode(null);
      navigate(`${route.path}/${nextId}`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!currentSelectedId) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const deletedRecord = await deleteEntityRecord(entity, currentSelectedId);
      const deletedId = recordId(deletedRecord, config);

      setRecords((current) =>
        current.map((record) => (recordId(record, config) === deletedId ? deletedRecord : record))
      );
      setSelectedId(deletedId);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'No se pudo eliminar.');
    } finally {
      setSaving(false);
      setConfirmingDelete(false);
    }
  }

  return (
    <section className="module-page entity-page">
      <div className="module-hero">
        <div className="module-title-block">
          <span className="module-icon">
            <Icon aria-hidden="true" size={20} />
          </span>
          <div>
            <h1>{route.label}</h1>
            <p>{route.description}</p>
          </div>
        </div>
        <div className="module-actions">
          <Badge tone="info">Fase 3</Badge>
          <button className="button button-secondary" onClick={() => void fetchEntityRecords(entity).then(setRecords)} type="button">
            {loading ? <Loader2 aria-hidden="true" className="spin-icon" size={15} /> : null}
            Actualizar
          </button>
          <button className="button button-primary" onClick={openCreateForm} type="button">
            <Plus aria-hidden="true" size={15} />
            Crear
          </button>
        </div>
      </div>

      <nav className="segment-tabs" aria-label={`Subvistas de ${route.label}`}>
        {config.views.map((view) => (
          <button
            className={view.label === activeView ? 'segment-tab segment-tab-active' : 'segment-tab'}
            key={view.label}
            onClick={() => setActiveView(view.label)}
            type="button"
          >
            {view.label}
          </button>
        ))}
      </nav>

      <div className="entity-toolbar">
        <label className="entity-search">
          <Search aria-hidden="true" size={16} />
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Buscar en ${route.label.toLowerCase()}`}
            type="search"
            value={search}
          />
        </label>
        <div className="entity-count">
          <strong>{filteredRecords.length}</strong>
          <span>{filteredRecords.length === 1 ? 'registro' : 'registros'}</span>
        </div>
      </div>

      {error ? (
        <div className="settings-alert" role="alert">
          <AlertTriangle aria-hidden="true" size={16} />
          {error}
        </div>
      ) : null}

      <div className={isFocusedRecord ? 'entity-layout entity-layout-focused' : 'entity-layout'}>
        <article className="panel entity-main-panel">
          <div className="panel-header">
            <div>
              <h2>Listado</h2>
              <p>{activeView}</p>
            </div>
          </div>

          {loading ? (
            <div className="entity-empty">
              <Loader2 aria-hidden="true" className="spin-icon" size={18} />
              <span>Cargando datos</span>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="entity-empty">
              <span>Sin registros</span>
              <button className="link-button" onClick={openCreateForm} type="button">
                Crear primero
                <ArrowUpRight aria-hidden="true" size={14} />
              </button>
            </div>
          ) : (
            <div className="data-table entity-table">
              <div
                className="data-row data-head entity-row"
                style={{ gridTemplateColumns: entityColumns }}
              >
                {config.columns.map((column) => (
                  <span key={column.field}>{column.label}</span>
                ))}
              </div>
              {filteredRecords.map((record) => {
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
                    onClick={() => selectRecord(record)}
                    onKeyDown={(event) => handleRowKeyDown(event, record)}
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
          )}
        </article>

        <aside
          className={
            isFocusedRecord
              ? 'panel entity-side-panel entity-side-panel-focus'
              : 'panel entity-side-panel'
          }
        >
          {formMode ? (
            <form className="entity-form" onSubmit={handleSubmit}>
              <div className="panel-header">
                <div>
                  <h2>{formMode === 'edit' ? 'Editar' : 'Nuevo registro'}</h2>
                  <p>{route.label}</p>
                </div>
                <button
                  aria-label="Cerrar formulario"
                  className="icon-button"
                  onClick={() => setFormMode(null)}
                  type="button"
                >
                  <X aria-hidden="true" size={16} />
                </button>
              </div>

              <div className="entity-form-grid">
                {config.fields.map((field) => (
                  <EntityField
                    field={field}
                    key={field.name}
                    onChange={handleFieldChange}
                    options={field.relation ? relationOptions[field.relation] : undefined}
                    value={formValues[field.name] ?? ''}
                  />
                ))}
              </div>

              <div className="entity-form-actions">
                <button className="button button-secondary" onClick={() => setFormMode(null)} type="button">
                  Cancelar
                </button>
                <button className="button button-primary" disabled={saving} type="submit">
                  <Save aria-hidden="true" size={15} />
                  {saving ? 'Guardando' : 'Guardar'}
                </button>
              </div>
            </form>
          ) : selectedRecord && isFocusedRecord ? (
            <EntityWorkspace
              config={config}
              entity={entity}
              onConvert={handleConvert}
              onDelete={() => setConfirmingDelete(true)}
              onEdit={openEditForm}
              onOpenRecord={openConnectedRecord}
              onWorkspaceAction={(action) => void handleWorkspaceAction(action)}
              record={selectedRecord}
              relatedLoading={relatedLoading}
              relatedRecords={relatedRecords}
              saving={saving}
              workspaceAction={workspaceAction}
              workspaceMessage={workspaceMessage}
            />
          ) : selectedRecord ? (
            <div className="entity-detail">
              <div className="panel-header">
                <div>
                  <h2>Detalle</h2>
                  <p>{currentSelectedId}</p>
                </div>
                <button
                  className="button button-secondary"
                  onClick={() => openEditForm(selectedRecord)}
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
                      <Badge tone={getStatusTone(selectedRecord[column.field])}>
                        {humanize(selectedRecord[column.field])}
                      </Badge>
                    ) : (
                      <strong>{formatCellValue(selectedRecord, column)}</strong>
                    )}
                  </div>
                ))}
                {config.linkFields
                  .filter((link) => selectedRecord[link.field])
                  .map((link) => (
                    <a
                      className="entity-link-card"
                      href={String(selectedRecord[link.field])}
                      key={link.field}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {link.label}
                      <ExternalLink aria-hidden="true" size={14} />
                    </a>
                  ))}
              </div>

              <button
                className="button button-secondary"
                onClick={() => navigate(`${route.path}/${currentSelectedId}`)}
                type="button"
              >
                <ArrowUpRight aria-hidden="true" size={14} />
                Abrir ficha
              </button>

              <div className="entity-workspace-actions">
                {getWorkspaceActions(entity, selectedRecord).map((item) => {
                  const ActionIcon = item.icon;

                  return (
                    <button
                      className="button button-secondary"
                      disabled={Boolean(workspaceAction) || saving}
                      key={item.action}
                      onClick={() => void handleWorkspaceAction(item.action)}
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

              <button
                className="danger-link"
                disabled={saving}
                onClick={() => setConfirmingDelete(true)}
                type="button"
              >
                <Trash2 aria-hidden="true" size={14} />
                Archivar
              </button>
            </div>
          ) : (
            <div className="entity-empty entity-empty-side">
              <span>Sin selección</span>
              <button className="button button-primary" onClick={openCreateForm} type="button">
                <Plus aria-hidden="true" size={15} />
                Crear
              </button>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        confirmLabel="Archivar"
        description={
          selectedRecord
            ? `"${recordTitle(selectedRecord, entity)}" pasará a estado "${humanize(
                archiveStates[entity]
              )}". Es un archivado lógico: el registro se conserva en Google Sheets y sale de las vistas activas.`
            : ''
        }
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => void handleDelete()}
        open={confirmingDelete}
        pending={saving}
        pendingLabel="Archivando…"
        title={`Archivar ${entityLabels[entity].singular.toLowerCase()}`}
      />

      {pendingConversion ? (
        <ConfirmDialog
          confirmLabel={pendingConversion.label}
          description={pendingConversion.confirmDescription}
          onCancel={() => setPendingConversion(null)}
          onConfirm={() => void runConversion(pendingConversion.action)}
          open
          pending={Boolean(workspaceAction)}
          title={pendingConversion.confirmTitle}
          tone="primary"
        />
      ) : null}

      <CloseProjectDialog
        onCancel={() => setClosingProject(false)}
        onSubmit={(payload) =>
          void runConversion('close_project', payload as unknown as Record<string, unknown>)
        }
        open={closingProject}
        pending={Boolean(workspaceAction)}
        projectTitle={selectedRecord ? recordTitle(selectedRecord, entity) : ''}
      />
    </section>
  );
}
