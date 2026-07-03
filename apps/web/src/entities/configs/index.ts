import type { EntityKey, EntityRecord } from '../../services/entities';
import { numberFieldNames, type EntityPageConfig, type RelationKey } from '../meta';

type RelationConfig = {
  allowedStatuses: string[];
  entity: EntityKey;
  idField: string;
  titleField: string;
};

export const relationConfigs: Record<RelationKey, RelationConfig> = {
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

export const statusOptions = {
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

export const entityPageConfigs: Record<EntityKey, EntityPageConfig> = {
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

export const relationLoadKeys: Record<EntityKey, EntityKey[]> = {
  clients: ['projects', 'ideas', 'opportunities', 'invoices', 'tasks'],
  ideas: ['clients', 'projects', 'opportunities', 'tasks'],
  invoices: ['clients', 'projects', 'opportunities'],
  opportunities: ['clients', 'projects', 'ideas', 'invoices'],
  projects: ['clients', 'tasks', 'ideas', 'opportunities', 'invoices'],
  tasks: ['projects', 'clients']
};

export function createInitialForm(config: EntityPageConfig, record?: EntityRecord) {
  const next: Record<string, string> = {};

  for (const field of config.fields) {
    const value = record?.[field.name] ?? config.defaultValues[field.name] ?? '';
    next[field.name] = String(value ?? '');
  }

  return next;
}

export function buildPayload(config: EntityPageConfig, values: Record<string, string>) {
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

export function filterRecords(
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

export function buildRelationOptions(relation: RelationKey, records: EntityRecord[]) {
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
