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
  ideas: {
    allowedStatuses: ['capturada', 'en_revision', 'en_investigacion', 'en_validacion', 'priorizada', 'aprobada'],
    entity: 'ideas',
    idField: 'idea_id',
    titleField: 'titulo'
  },
  invoices: {
    allowedStatuses: ['facturada', 'pagada_parcialmente', 'vencida'],
    entity: 'invoices',
    idField: 'factura_id',
    titleField: 'concepto'
  },
  needs: {
    allowedStatuses: ['nueva', 'en_analisis'],
    entity: 'needs',
    idField: 'necesidad_id',
    titleField: 'descripcion'
  },
  opportunities: {
    allowedStatuses: [
      'nueva',
      'calificada',
      'en_descubrimiento',
      'propuesta_pendiente',
      'propuesta_enviada',
      'negociacion'
    ],
    entity: 'opportunities',
    idField: 'oportunidad_id',
    titleField: 'titulo'
  },
  projects: {
    allowedStatuses: ['activo', 'planeado', 'bloqueado', 'en_revision', 'en_pausa'],
    entity: 'projects',
    idField: 'proyecto_id',
    titleField: 'titulo'
  },
  research: {
    allowedStatuses: ['pendiente', 'en_curso', 'completa', 'requiere_validacion'],
    entity: 'research',
    idField: 'investigacion_id',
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
  ],
  needs: [
    { label: 'Nueva', value: 'nueva' },
    { label: 'En análisis', value: 'en_analisis' },
    { label: 'Convertida idea', value: 'convertida_idea' },
    { label: 'Convertida oportunidad', value: 'convertida_oportunidad' },
    { label: 'Convertida tarea', value: 'convertida_tarea' },
    { label: 'Convertida proyecto', value: 'convertida_proyecto' },
    { label: 'Descartada', value: 'descartada' }
  ],
  research: [
    { label: 'Pendiente', value: 'pendiente' },
    { label: 'En curso', value: 'en_curso' },
    { label: 'Completa', value: 'completa' },
    { label: 'Requiere validación', value: 'requiere_validacion' },
    { label: 'Archivada', value: 'archivada' }
  ],
  proposals: [
    { label: 'Borrador', value: 'borrador' },
    { label: 'En revisión', value: 'en_revision' },
    { label: 'Aprobada internamente', value: 'aprobada_internamente' },
    { label: 'Enviada', value: 'enviada' },
    { label: 'Aceptada', value: 'aceptada' },
    { label: 'Rechazada', value: 'rechazada' },
    { label: 'Vencida', value: 'vencida' }
  ],
  contracts: [
    { label: 'Borrador', value: 'borrador' },
    { label: 'Activo', value: 'activo' },
    { label: 'Vencido', value: 'vencido' },
    { label: 'Terminado', value: 'terminado' },
    { label: 'Cancelado', value: 'cancelado' }
  ],
  milestones: [
    { label: 'Pendiente', value: 'pendiente' },
    { label: 'En progreso', value: 'en_progreso' },
    { label: 'Cumplido', value: 'cumplido' },
    { label: 'Vencido', value: 'vencido' },
    { label: 'Cancelado', value: 'cancelado' }
  ],
  trainings: [
    { label: 'Por evaluar', value: 'por_evaluar' },
    { label: 'Planeado', value: 'planeado' },
    { label: 'En curso', value: 'en_curso' },
    { label: 'Completado', value: 'completado' },
    { label: 'Descartado', value: 'descartado' }
  ]
} satisfies Partial<Record<EntityKey, Array<{ label: string; value: string }>>>;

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
      { field: 'fecha_fin_estimada', label: 'Fecha fin', type: 'date' },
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
      {
        label: 'Tipo',
        name: 'tipo',
        options: [
          { label: 'Cliente', value: 'cliente' },
          { label: 'Interno', value: 'interno' },
          { label: 'Investigación', value: 'investigacion' },
          { label: 'Producto', value: 'producto' },
          { label: 'Comercial', value: 'comercial' },
          { label: 'Implementación', value: 'implementacion' },
          { label: 'Mejora', value: 'mejora' }
        ],
        required: true,
        type: 'select'
      },
      { label: 'Cliente', name: 'cliente_id', relation: 'clients', type: 'select' },
      { label: 'Responsable', name: 'responsable', required: true },
      { label: 'Fecha inicio', name: 'fecha_inicio', type: 'date' },
      { label: 'Fecha fin estimada', name: 'fecha_fin_estimada', type: 'date' },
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
      { field: 'proyecto_id', label: 'Proyecto', relation: 'projects' }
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
      { label: 'Descripción', name: 'descripcion', type: 'textarea' }
    ],
    guide: {
      purpose: 'Cada tarea reúne acciones concretas. Puedes completarla con un clic o dividirla en varias acciones con fecha.',
      steps: ['Captura la tarea', 'Agrega acciones y fechas', 'Completa desde la lista o el kanban']
    },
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
      { field: 'fecha_cierre_esperada', label: 'Cierre', type: 'date' },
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
      { label: 'Fecha cierre esperada', name: 'fecha_cierre_esperada', type: 'date' },
      { label: 'Descripción', name: 'descripcion', type: 'textarea' },
      { label: 'Próxima acción', name: 'proxima_accion' }
    ],
    guide: {
      purpose: 'La oportunidad es el contenedor comercial. Aquí se controla si existe propuesta, si fue enviada y qué sigue.',
      steps: ['Califica la oportunidad', 'Crea y envía la propuesta', 'Negocia y convierte en proyecto']
    },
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
      { label: 'Proyecto', name: 'proyecto_id', relation: 'projects', type: 'select' },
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
  },
  contacts: {
    canArchive: false,
    columns: [
      { field: 'nombre', label: 'Contacto' },
      { field: 'cargo', label: 'Cargo' },
      { field: 'cliente_id', label: 'Cliente' },
      { field: 'email', label: 'Email' },
      { field: 'celular', label: 'Celular' }
    ],
    defaultValues: {},
    entity: 'contacts',
    fields: [
      { group: 'Datos básicos', label: 'Nombre', name: 'nombre', required: true },
      { group: 'Datos básicos', label: 'Cargo', name: 'cargo' },
      { group: 'Datos básicos', label: 'Email', name: 'email', type: 'email' },
      { group: 'Datos básicos', label: 'Celular', name: 'celular', type: 'tel' },
      {
        group: 'Relaciones',
        label: 'Cliente',
        name: 'cliente_id',
        relation: 'clients',
        required: true,
        type: 'select'
      },
      {
        group: 'Evaluación',
        label: 'Rol',
        name: 'rol',
        options: [
          { label: 'Decisor', value: 'decisor' },
          { label: 'Influenciador', value: 'influenciador' },
          { label: 'Usuario', value: 'usuario' },
          { label: 'Financiero', value: 'financiero' },
          { label: 'Legal', value: 'legal' },
          { label: 'Técnico', value: 'tecnico' },
          { label: 'Operativo', value: 'operativo' },
          { label: 'Otro', value: 'otro' }
        ],
        type: 'select'
      },
      {
        group: 'Evaluación',
        label: 'Influencia',
        name: 'influencia',
        options: [
          { label: 'Alta', value: 'alta' },
          { label: 'Media', value: 'media' },
          { label: 'Baja', value: 'baja' }
        ],
        type: 'select'
      },
      {
        group: 'Evaluación',
        label: 'Relación',
        name: 'relacion',
        options: [
          { label: 'Fuerte', value: 'fuerte' },
          { label: 'Normal', value: 'normal' },
          { label: 'Débil', value: 'debil' }
        ],
        type: 'select'
      },
      { group: 'Seguimiento', label: 'Notas', name: 'notas', type: 'textarea' }
    ],
    idField: 'contacto_id',
    linkFields: [],
    titleField: 'nombre',
    views: [{ label: 'Todos' }]
  },
  needs: {
    columns: [
      { field: 'descripcion', label: 'Necesidad' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'urgencia', label: 'Urgencia', type: 'number' },
      { field: 'impacto', label: 'Impacto', type: 'number' },
      { field: 'proxima_accion', label: 'Próxima acción' }
    ],
    defaultValues: {
      estado: 'nueva'
    },
    entity: 'needs',
    fields: [
      {
        group: 'Datos básicos',
        label: 'Descripción',
        name: 'descripcion',
        required: true,
        type: 'textarea'
      },
      {
        group: 'Datos básicos',
        label: 'Estado',
        name: 'estado',
        options: statusOptions.needs,
        required: true,
        type: 'select'
      },
      { group: 'Relaciones', label: 'Cliente', name: 'cliente_id', relation: 'clients', type: 'select' },
      { group: 'Relaciones', label: 'Proyecto', name: 'proyecto_id', relation: 'projects', type: 'select' },
      { group: 'Evaluación', label: 'Urgencia', name: 'urgencia', type: 'number' },
      { group: 'Evaluación', label: 'Impacto', name: 'impacto', type: 'number' },
      { group: 'Evaluación', label: 'Evidencia', name: 'evidencia', type: 'textarea' },
      { group: 'Seguimiento', label: 'Próxima acción', name: 'proxima_accion' }
    ],
    idField: 'necesidad_id',
    linkFields: [],
    statusField: 'estado',
    titleField: 'descripcion',
    views: [
      { label: 'Todas' },
      { label: 'Nuevas', status: 'nueva' },
      { label: 'En análisis', status: 'en_analisis' },
      { label: 'Descartadas', status: 'descartada' }
    ]
  },
  research: {
    columns: [
      { field: 'titulo', label: 'Investigación' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'tipo_origen', label: 'Origen' },
      {
        field: 'origen_id',
        label: 'Origen',
        relationBy: {
          sourceField: 'tipo_origen',
          map: {
            cliente: 'clients',
            idea: 'ideas',
            necesidad: 'needs',
            oportunidad: 'opportunities',
            proyecto: 'projects'
          }
        }
      },
      { field: 'doc_url', label: 'Doc', type: 'link' }
    ],
    defaultValues: {
      estado: 'pendiente',
      proposito: 'explorar',
      tipo_origen: 'idea'
    },
    entity: 'research',
    fields: [
      { group: 'Datos básicos', label: 'Título', name: 'titulo', required: true },
      {
        group: 'Datos básicos',
        label: '¿Para qué se hace?',
        name: 'proposito',
        options: [
          { label: 'Explorar una idea o problema', value: 'explorar' },
          { label: 'Validar una hipótesis', value: 'validar' },
          { label: 'Mejorar algo existente', value: 'mejorar' },
          { label: 'Comparar alternativas', value: 'comparar' },
          { label: 'Tomar una decisión', value: 'decidir' },
          { label: 'Resolver un problema', value: 'resolver_problema' }
        ],
        required: true,
        type: 'select',
        wide: true
      },
      {
        group: 'Datos básicos',
        label: 'Estado',
        name: 'estado',
        options: statusOptions.research,
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Tipo de origen',
        name: 'tipo_origen',
        options: [
          { label: 'Idea', value: 'idea' },
          { label: 'Cliente', value: 'cliente' },
          { label: 'Proyecto', value: 'proyecto' },
          { label: 'Oportunidad', value: 'oportunidad' },
          { label: 'Necesidad', value: 'necesidad' }
        ],
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Registro de origen',
        name: 'origen_id',
        relationBy: {
          sourceField: 'tipo_origen',
          map: {
            cliente: 'clients',
            idea: 'ideas',
            necesidad: 'needs',
            oportunidad: 'opportunities',
            proyecto: 'projects'
          }
        },
        required: true,
        type: 'select'
      },
      { group: 'Relaciones', label: 'Cliente', name: 'cliente_id', relation: 'clients', type: 'select' },
      { group: 'Evaluación', label: 'Problema', name: 'problema', type: 'textarea' },
      { group: 'Evaluación', label: 'Hallazgos', name: 'hallazgos', type: 'textarea' },
      { group: 'Evaluación', label: 'Conclusión', name: 'conclusion', type: 'textarea' },
      { group: 'Evaluación', label: 'Recomendación', name: 'recomendacion', type: 'textarea' }
    ],
    guide: {
      purpose: 'Una investigación responde una pregunta para mejorar, validar, comparar o decidir. Siempre nace desde un registro real.',
      steps: ['Elige el origen', 'Define el propósito', 'Registra hallazgos y recomendación']
    },
    idField: 'investigacion_id',
    linkFields: [{ field: 'doc_url', label: 'Doc investigación' }],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todas' },
      { label: 'Pendientes', status: 'pendiente' },
      { label: 'En curso', status: 'en_curso' },
      { label: 'Completas', status: 'completa' },
      { label: 'Requieren validación', status: 'requiere_validacion' }
    ]
  },
  validations: {
    canArchive: false,
    columns: [
      { field: 'hipotesis', label: 'Hipótesis' },
      { field: 'metodo', label: 'Método' },
      { field: 'tipo_origen', label: 'Origen' },
      { field: 'decision', label: 'Decisión', tone: true }
    ],
    defaultValues: {
      metodo: 'entrevista',
      tipo_origen: 'idea'
    },
    entity: 'validations',
    fields: [
      {
        group: 'Datos básicos',
        label: 'Hipótesis',
        name: 'hipotesis',
        required: true,
        type: 'textarea'
      },
      {
        group: 'Datos básicos',
        label: 'Método',
        name: 'metodo',
        options: [
          { label: 'Entrevista', value: 'entrevista' },
          { label: 'Encuesta', value: 'encuesta' },
          { label: 'Prototipo', value: 'prototipo' },
          { label: 'Landing page', value: 'landing_page' },
          { label: 'Cotización', value: 'cotizacion' },
          { label: 'Prueba interna', value: 'prueba_interna' },
          { label: 'Prueba cliente', value: 'prueba_cliente' },
          { label: 'Venta real', value: 'venta_real' },
          { label: 'Análisis financiero', value: 'analisis_financiero' },
          { label: 'Revisión técnica', value: 'revision_tecnica' }
        ],
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Tipo de origen',
        name: 'tipo_origen',
        options: [
          { label: 'Idea', value: 'idea' },
          { label: 'Investigación', value: 'investigacion' },
          { label: 'Oportunidad', value: 'oportunidad' },
          { label: 'Proyecto', value: 'proyecto' }
        ],
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Registro a validar',
        name: 'origen_id',
        relationBy: {
          sourceField: 'tipo_origen',
          map: {
            idea: 'ideas',
            investigacion: 'research',
            oportunidad: 'opportunities',
            proyecto: 'projects'
          }
        },
        required: true,
        type: 'select'
      },
      { group: 'Evaluación', label: 'Criterio de éxito', name: 'criterio_exito' },
      { group: 'Evaluación', label: 'Resultado', name: 'resultado', type: 'textarea' },
      {
        group: 'Evaluación',
        label: 'Decisión',
        name: 'decision',
        options: [
          { label: 'Continuar', value: 'continuar' },
          { label: 'Pausar', value: 'pausar' },
          { label: 'Descartar', value: 'descartar' },
          { label: 'Convertir', value: 'convertir' }
        ],
        type: 'select'
      },
      { group: 'Seguimiento', label: 'Aprendizaje', name: 'aprendizaje', type: 'textarea' },
      { group: 'Seguimiento', label: 'Evidencia', name: 'evidencia' }
    ],
    guide: {
      purpose: 'Una validación sirve para convertir una hipótesis en una decisión sustentada por evidencia.',
      steps: ['Formula la hipótesis', 'Define método y criterio de éxito', 'Registra resultado y decisión']
    },
    idField: 'validacion_id',
    linkFields: [],
    titleField: 'hipotesis',
    views: [{ label: 'Todas' }]
  },
  proposals: {
    columns: [
      { field: 'titulo', label: 'Propuesta' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'precio', label: 'Precio', type: 'currency' },
      { field: 'doc_url', label: 'Doc', type: 'link' }
    ],
    defaultValues: {
      estado: 'borrador'
    },
    entity: 'proposals',
    fields: [
      { group: 'Datos básicos', label: 'Título', name: 'titulo', required: true },
      {
        group: 'Datos básicos',
        label: 'Estado',
        name: 'estado',
        options: statusOptions.proposals,
        required: true,
        type: 'select'
      },
      { group: 'Datos básicos', label: 'Precio', name: 'precio', type: 'number' },
      { group: 'Datos básicos', label: 'Alcance', name: 'alcance', type: 'textarea' },
      {
        group: 'Relaciones',
        label: 'Cliente',
        name: 'cliente_id',
        relation: 'clients',
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Oportunidad',
        name: 'oportunidad_id',
        relation: 'opportunities',
        type: 'select'
      },
      { group: 'Seguimiento', label: 'Cronograma', name: 'cronograma', type: 'textarea' }
    ],
    idField: 'propuesta_id',
    linkFields: [{ field: 'doc_url', label: 'Propuesta Docs' }],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todas' },
      { label: 'Borradores', status: 'borrador' },
      { label: 'En revisión', status: 'en_revision' },
      { label: 'Enviadas', status: 'enviada' },
      { label: 'Aceptadas', status: 'aceptada' },
      { label: 'Rechazadas', status: 'rechazada' }
    ]
  },
  contracts: {
    columns: [
      { field: 'titulo', label: 'Contrato' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'vigencia_inicio', label: 'Inicio', type: 'date' },
      { field: 'vigencia_fin', label: 'Fin', type: 'date' },
      { field: 'doc_url', label: 'Doc', type: 'link' }
    ],
    defaultValues: {
      estado: 'borrador'
    },
    entity: 'contracts',
    fields: [
      { group: 'Datos básicos', label: 'Título', name: 'titulo', required: true },
      {
        group: 'Datos básicos',
        label: 'Estado',
        name: 'estado',
        options: statusOptions.contracts,
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Cliente',
        name: 'cliente_id',
        relation: 'clients',
        required: true,
        type: 'select'
      },
      { group: 'Relaciones', label: 'Propuesta ID', name: 'propuesta_id' },
      { group: 'Seguimiento', label: 'Vigencia inicio', name: 'vigencia_inicio', type: 'date' },
      { group: 'Seguimiento', label: 'Vigencia fin', name: 'vigencia_fin', type: 'date' },
      {
        group: 'Seguimiento',
        label: 'Condiciones de pago',
        name: 'condiciones_pago',
        type: 'textarea'
      }
    ],
    idField: 'contrato_id',
    linkFields: [{ field: 'doc_url', label: 'Contrato Docs' }],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todos' },
      { label: 'Borradores', status: 'borrador' },
      { label: 'Activos', status: 'activo' },
      { label: 'Vencidos', status: 'vencido' },
      { label: 'Terminados', status: 'terminado' }
    ]
  },
  milestones: {
    columns: [
      { field: 'titulo', label: 'Hito' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'fecha_compromiso', label: 'Compromiso', type: 'date' },
      { field: 'proyecto_id', label: 'Proyecto', relation: 'projects' }
    ],
    defaultValues: {
      estado: 'pendiente'
    },
    entity: 'milestones',
    fields: [
      { group: 'Datos básicos', label: 'Título', name: 'titulo', required: true },
      {
        group: 'Datos básicos',
        label: 'Estado',
        name: 'estado',
        options: statusOptions.milestones,
        required: true,
        type: 'select'
      },
      { group: 'Datos básicos', label: 'Descripción', name: 'descripcion', type: 'textarea' },
      {
        group: 'Relaciones',
        label: 'Proyecto',
        name: 'proyecto_id',
        relation: 'projects',
        required: true,
        type: 'select'
      },
      { group: 'Seguimiento', label: 'Fecha compromiso', name: 'fecha_compromiso', type: 'date' },
      { group: 'Seguimiento', label: 'Valor facturable', name: 'valor_facturable', type: 'number' }
    ],
    idField: 'hito_id',
    linkFields: [],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todos' },
      { label: 'Pendientes', status: 'pendiente' },
      { label: 'En progreso', status: 'en_progreso' },
      { label: 'Cumplidos', status: 'cumplido' }
    ]
  },
  payments: {
    canArchive: false,
    columns: [
      { field: 'pago_id', label: 'Pago' },
      { field: 'factura_id', label: 'Factura' },
      { field: 'valor_pagado', label: 'Valor', type: 'currency' },
      { field: 'fecha_pago', label: 'Fecha', type: 'date' }
    ],
    defaultValues: {
      moneda: 'COP'
    },
    entity: 'payments',
    fields: [
      { group: 'Datos básicos', label: 'Valor pagado', name: 'valor_pagado', required: true, type: 'number' },
      {
        group: 'Datos básicos',
        label: 'Moneda',
        name: 'moneda',
        options: [
          { label: 'COP', value: 'COP' },
          { label: 'USD', value: 'USD' },
          { label: 'EUR', value: 'EUR' },
          { label: 'Otro', value: 'otro' }
        ],
        required: true,
        type: 'select'
      },
      { group: 'Datos básicos', label: 'Fecha de pago', name: 'fecha_pago', required: true, type: 'date' },
      { group: 'Datos básicos', label: 'Método de pago', name: 'metodo_pago' },
      {
        group: 'Relaciones',
        label: 'Factura',
        name: 'factura_id',
        relation: 'invoices',
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Cliente',
        name: 'cliente_id',
        relation: 'clients',
        required: true,
        type: 'select'
      },
      { group: 'Seguimiento', label: 'Soporte URL', name: 'soporte_url', type: 'url' },
      { group: 'Seguimiento', label: 'Notas', name: 'notas', type: 'textarea' }
    ],
    idField: 'pago_id',
    linkFields: [{ field: 'soporte_url', label: 'Soporte de pago' }],
    titleField: 'pago_id',
    views: [{ label: 'Todos' }]
  },
  results: {
    canArchive: false,
    columns: [
      { field: 'metrica', label: 'Métrica' },
      { field: 'tipo', label: 'Tipo' },
      { field: 'valor_esperado', label: 'Esperado' },
      { field: 'valor_real', label: 'Real' }
    ],
    defaultValues: {
      tipo: 'otro'
    },
    entity: 'results',
    fields: [
      {
        group: 'Datos básicos',
        label: 'Tipo',
        name: 'tipo',
        options: [
          { label: 'Financiero', value: 'financiero' },
          { label: 'Operativo', value: 'operativo' },
          { label: 'Comercial', value: 'comercial' },
          { label: 'Innovación', value: 'innovacion' },
          { label: 'Satisfacción cliente', value: 'satisfaccion_cliente' },
          { label: 'Otro', value: 'otro' }
        ],
        required: true,
        type: 'select'
      },
      { group: 'Datos básicos', label: 'Métrica', name: 'metrica' },
      { group: 'Relaciones', label: 'Cliente', name: 'cliente_id', relation: 'clients', type: 'select' },
      { group: 'Relaciones', label: 'Proyecto', name: 'proyecto_id', relation: 'projects', type: 'select' },
      { group: 'Evaluación', label: 'Valor esperado', name: 'valor_esperado' },
      { group: 'Evaluación', label: 'Valor real', name: 'valor_real' },
      { group: 'Evaluación', label: 'Conclusión', name: 'conclusion', type: 'textarea' }
    ],
    idField: 'resultado_id',
    linkFields: [],
    titleField: 'metrica',
    views: [{ label: 'Todos' }]
  },
  learnings: {
    canArchive: false,
    columns: [
      { field: 'descripcion', label: 'Aprendizaje' },
      { field: 'origen', label: 'Origen' },
      {
        field: 'origen_id',
        label: 'Registro de origen',
        relationBy: {
          sourceField: 'origen',
          map: {
            cliente: 'clients',
            idea: 'ideas',
            investigacion: 'research',
            oportunidad: 'opportunities',
            proyecto: 'projects'
          }
        }
      },
      { field: 'recomendacion_futura', label: 'Recomendación' }
    ],
    defaultValues: {
      origen: 'proyecto'
    },
    entity: 'learnings',
    fields: [
      {
        group: 'Datos básicos',
        label: 'Descripción',
        name: 'descripcion',
        required: true,
        type: 'textarea'
      },
      {
        group: 'Relaciones',
        label: 'Origen',
        name: 'origen',
        options: [
          { label: 'Proyecto', value: 'proyecto' },
          { label: 'Idea', value: 'idea' },
          { label: 'Oportunidad', value: 'oportunidad' },
          { label: 'Investigación', value: 'investigacion' },
          { label: 'Cliente', value: 'cliente' }
        ],
        required: true,
        type: 'select'
      },
      {
        group: 'Relaciones',
        label: 'Registro de origen',
        name: 'origen_id',
        relationBy: {
          sourceField: 'origen',
          map: {
            cliente: 'clients',
            idea: 'ideas',
            investigacion: 'research',
            oportunidad: 'opportunities',
            proyecto: 'projects'
          }
        },
        required: true,
        type: 'select'
      },
      { group: 'Evaluación', label: 'Qué funcionó', name: 'que_funciono', type: 'textarea' },
      { group: 'Evaluación', label: 'Qué no funcionó', name: 'que_no_funciono', type: 'textarea' },
      {
        group: 'Evaluación',
        label: 'Recomendación futura',
        name: 'recomendacion_futura',
        type: 'textarea'
      }
    ],
    idField: 'aprendizaje_id',
    linkFields: [],
    titleField: 'descripcion',
    views: [{ label: 'Todos' }]
  },
  trainings: {
    columns: [
      { field: 'titulo', label: 'Entrenamiento' },
      { field: 'estado', label: 'Estado', tone: true },
      { field: 'prioridad', label: 'Prioridad', tone: true },
      { field: 'costo', label: 'Costo', type: 'currency' },
      { field: 'fecha_objetivo', label: 'Fecha objetivo', type: 'date' }
    ],
    defaultValues: {
      estado: 'por_evaluar',
      moneda: 'COP',
      prioridad: 'media',
      tipo: 'curso'
    },
    entity: 'trainings',
    fields: [
      { group: 'Datos básicos', label: 'Nombre', name: 'titulo', required: true },
      {
        group: 'Datos básicos',
        label: 'Tipo',
        name: 'tipo',
        options: [
          { label: 'Curso', value: 'curso' },
          { label: 'Taller', value: 'taller' },
          { label: 'Certificación', value: 'certificacion' },
          { label: 'Libro', value: 'libro' },
          { label: 'Mentoría', value: 'mentoria' },
          { label: 'Evento', value: 'evento' },
          { label: 'Otro', value: 'otro' }
        ],
        required: true,
        type: 'select'
      },
      {
        group: 'Datos básicos',
        label: 'Estado',
        name: 'estado',
        options: statusOptions.trainings,
        required: true,
        type: 'select'
      },
      {
        group: 'Datos básicos',
        label: 'Prioridad',
        name: 'prioridad',
        options: [
          { label: 'Baja', value: 'baja' },
          { label: 'Media', value: 'media' },
          { label: 'Alta', value: 'alta' }
        ],
        required: true,
        type: 'select'
      },
      { group: 'Intención', label: '¿Qué quiero aprender?', name: 'objetivo', required: true, type: 'textarea' },
      { group: 'Intención', label: 'Resultado esperado', name: 'resultado_esperado', type: 'textarea' },
      { group: 'Plan', label: 'Proveedor', name: 'proveedor' },
      { group: 'Plan', label: 'Proyecto relacionado', name: 'proyecto_id', relation: 'projects', type: 'select' },
      { group: 'Plan', label: 'Objetivo relacionado', name: 'objetivo_relacionado' },
      { group: 'Plan', label: 'Costo', name: 'costo', type: 'number' },
      { group: 'Plan', label: 'Duración estimada (horas)', name: 'duracion_horas', type: 'number' },
      { group: 'Plan', label: 'Fecha objetivo', name: 'fecha_objetivo', type: 'date' },
      { group: 'Plan', label: 'Enlace', name: 'url', type: 'url' },
      { group: 'Seguimiento', label: 'Beneficio esperado', name: 'beneficio_esperado', type: 'textarea' },
      { group: 'Seguimiento', label: 'Cómo se aplicó', name: 'aplicacion', type: 'textarea' },
      { group: 'Seguimiento', label: 'Acción de seguimiento', name: 'accion_seguimiento' },
      { group: 'Seguimiento', label: 'Notas', name: 'notas', type: 'textarea' }
    ],
    guide: {
      purpose: 'Planifica formación con intención: qué quieres aprender, qué resultado esperas, cuánto cuesta y cuándo hacerlo.',
      steps: ['Evalúa valor y costo', 'Agenda una fecha objetivo', 'Marca en curso o completado']
    },
    idField: 'entrenamiento_id',
    linkFields: [{ field: 'url', label: 'Abrir entrenamiento' }],
    statusField: 'estado',
    titleField: 'titulo',
    views: [
      { label: 'Todos' },
      { label: 'Por evaluar', status: 'por_evaluar' },
      { label: 'Planeados', status: 'planeado' },
      { label: 'En curso', status: 'en_curso' },
      { label: 'Completados', status: 'completado' }
    ]
  }
};

export const relationLoadKeys: Record<EntityKey, EntityKey[]> = {
  clients: [
    'contacts',
    'projects',
    'ideas',
    'needs',
    'research',
    'opportunities',
    'invoices',
    'tasks',
    'results',
    'learnings'
  ],
  contacts: ['clients'],
  contracts: ['clients'],
  ideas: ['clients', 'projects', 'opportunities', 'tasks', 'validations', 'research'],
  invoices: ['clients', 'projects', 'opportunities', 'payments'],
  learnings: ['clients', 'ideas', 'opportunities', 'projects', 'research'],
  milestones: ['projects'],
  needs: ['clients', 'projects', 'research'],
  opportunities: ['clients', 'projects', 'ideas', 'invoices', 'proposals', 'research', 'validations'],
  payments: ['clients', 'invoices'],
  projects: ['clients', 'tasks', 'ideas', 'opportunities', 'invoices', 'milestones', 'needs', 'research', 'validations'],
  proposals: ['clients', 'opportunities'],
  research: ['clients', 'ideas', 'projects', 'opportunities', 'needs', 'validations'],
  results: ['clients', 'projects'],
  tasks: ['projects', 'clients'],
  trainings: ['projects'],
  validations: ['ideas', 'research', 'opportunities', 'projects']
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

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function filterRecords(
  records: EntityRecord[],
  config: EntityPageConfig,
  search: string,
  status?: string
) {
  const normalizedSearch = normalizeText(search.trim());

  return records.filter((record) => {
    const matchesStatus =
      !status || (config.statusField !== undefined && record[config.statusField] === status);
    const searchable = [
      record[config.titleField],
      record.proxima_accion,
      record.descripcion,
      record.notas,
      record.cliente_id,
      record.proyecto_id
    ]
      .map((value) => normalizeText(String(value ?? '')))
      .join(' ');

    return matchesStatus && (!normalizedSearch || searchable.includes(normalizedSearch));
  });
}

export function buildRelationTitleMap(relation: RelationKey, records: EntityRecord[]) {
  const relationConfig = relationConfigs[relation];
  const titles: Record<string, string> = {};

  for (const record of records) {
    const id = String(record[relationConfig.idField] ?? '');

    if (!id) {
      continue;
    }

    titles[id] = String(record[relationConfig.titleField] ?? '').trim() || id;
  }

  return titles;
}

export function buildRelationOptions(relation: RelationKey, records: EntityRecord[]) {
  const relationConfig = relationConfigs[relation];

  return records
    .filter((record) => {
      const status = String(record.estado ?? '').toLowerCase();

      return relationConfig.allowedStatuses.length === 0 || relationConfig.allowedStatuses.includes(status);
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
