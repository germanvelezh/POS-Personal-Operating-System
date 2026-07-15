import type { EntityKey } from '../schemas/entities.js';

export type EntityRouteKey =
  | 'actions'
  | 'activity'
  | 'clients'
  | 'contacts'
  | 'contracts'
  | 'documents'
  | 'ideas'
  | 'invoices'
  | 'learnings'
  | 'milestones'
  | 'needs'
  | 'opportunities'
  | 'payments'
  | 'projects'
  | 'proposals'
  | 'relations'
  | 'research'
  | 'results'
  | 'tasks'
  | 'trainings'
  | 'validations';

export type EntityRouteConfig = {
  defaults: Record<string, unknown>;
  idField: string;
  internalClientFallback?: boolean;
  repositoryKey: EntityKey;
  requiredCreateFields: string[];
  searchFields: string[];
  statusField?: string;
  titleField: string;
};

export const entityRouteConfigs: Record<EntityRouteKey, EntityRouteConfig> = {
  actions: {
    defaults: {
      estado: 'pendiente',
      prioridad: 'media',
      recurrencia: 'ninguna'
    },
    idField: 'accion_id',
    repositoryKey: 'actions',
    requiredCreateFields: ['titulo', 'entidad_tipo', 'entidad_id'],
    searchFields: ['titulo', 'entidad_tipo', 'entidad_id', 'notas'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  activity: {
    defaults: {},
    idField: 'log_id',
    repositoryKey: 'activityLog',
    requiredCreateFields: ['accion'],
    searchFields: ['accion', 'descripcion', 'entidad_tipo', 'entidad_id', 'usuario'],
    titleField: 'accion'
  },
  clients: {
    defaults: {
      estado: 'prospecto',
      naturaleza: 'empresa',
      tipo_cliente: 'externo'
    },
    idField: 'cliente_id',
    repositoryKey: 'clients',
    requiredCreateFields: ['nombre'],
    searchFields: ['nombre', 'email_principal', 'celular_principal', 'notas'],
    statusField: 'estado',
    titleField: 'nombre'
  },
  ideas: {
    defaults: {
      estado: 'capturada',
      origen: 'idea_suelta',
      tipo: 'otro'
    },
    idField: 'idea_id',
    internalClientFallback: true,
    repositoryKey: 'ideas',
    requiredCreateFields: ['titulo', 'descripcion'],
    searchFields: ['titulo', 'descripcion', 'comentarios', 'proxima_accion'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  projects: {
    defaults: {
      estado: 'planeado',
      facturable: false,
      origen: 'otro',
      responsable: 'Germán',
      semaforo: 'verde',
      tipo: 'interno'
    },
    idField: 'proyecto_id',
    internalClientFallback: true,
    repositoryKey: 'projects',
    requiredCreateFields: ['titulo'],
    searchFields: ['titulo', 'descripcion', 'objetivo', 'proxima_accion'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  tasks: {
    defaults: {
      estado: 'pendiente',
      prioridad: 'media',
      responsable: 'Germán',
      tipo: 'tarea'
    },
    idField: 'tarea_id',
    repositoryKey: 'tasks',
    requiredCreateFields: ['titulo', 'proyecto_id'],
    searchFields: ['titulo', 'descripcion', 'responsable', 'proxima_accion'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  opportunities: {
    defaults: {
      estado: 'nueva',
      moneda: 'COP',
      origen: 'lead'
    },
    idField: 'oportunidad_id',
    repositoryKey: 'opportunities',
    requiredCreateFields: ['titulo', 'cliente_id'],
    searchFields: ['titulo', 'descripcion', 'proxima_accion', 'razon_perdida'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  invoices: {
    defaults: {
      estado: 'por_facturar',
      modalidad: 'proyecto_cerrado',
      moneda: 'COP'
    },
    idField: 'factura_id',
    repositoryKey: 'invoices',
    requiredCreateFields: ['concepto', 'cliente_id', 'valor'],
    searchFields: ['concepto', 'doc_url', 'soporte_pago_url'],
    statusField: 'estado',
    titleField: 'concepto'
  },
  contacts: {
    defaults: {},
    idField: 'contacto_id',
    repositoryKey: 'contacts',
    requiredCreateFields: ['nombre', 'cliente_id'],
    searchFields: ['nombre', 'cargo', 'email', 'celular', 'notas'],
    titleField: 'nombre'
  },
  needs: {
    defaults: {
      estado: 'nueva'
    },
    idField: 'necesidad_id',
    internalClientFallback: true,
    repositoryKey: 'needs',
    requiredCreateFields: ['descripcion'],
    searchFields: ['descripcion', 'evidencia', 'proxima_accion'],
    statusField: 'estado',
    titleField: 'descripcion'
  },
  research: {
    defaults: {
      estado: 'pendiente'
    },
    idField: 'investigacion_id',
    repositoryKey: 'research',
    requiredCreateFields: ['titulo', 'tipo_origen', 'origen_id'],
    searchFields: ['titulo', 'problema', 'hallazgos', 'conclusion'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  validations: {
    defaults: {},
    idField: 'validacion_id',
    repositoryKey: 'validations',
    requiredCreateFields: ['tipo_origen', 'origen_id', 'hipotesis', 'metodo'],
    searchFields: ['hipotesis', 'resultado', 'aprendizaje'],
    titleField: 'hipotesis'
  },
  proposals: {
    defaults: {
      estado: 'borrador'
    },
    idField: 'propuesta_id',
    repositoryKey: 'proposals',
    requiredCreateFields: ['titulo', 'cliente_id'],
    searchFields: ['titulo', 'alcance'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  contracts: {
    defaults: {
      estado: 'borrador'
    },
    idField: 'contrato_id',
    repositoryKey: 'contracts',
    requiredCreateFields: ['titulo', 'cliente_id'],
    searchFields: ['titulo', 'condiciones_pago'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  milestones: {
    defaults: {
      estado: 'pendiente'
    },
    idField: 'hito_id',
    repositoryKey: 'milestones',
    requiredCreateFields: ['titulo', 'proyecto_id'],
    searchFields: ['titulo', 'descripcion'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  payments: {
    defaults: {},
    idField: 'pago_id',
    repositoryKey: 'payments',
    requiredCreateFields: ['factura_id', 'cliente_id', 'valor_pagado'],
    searchFields: ['metodo_pago', 'notas'],
    titleField: 'pago_id'
  },
  results: {
    defaults: {
      tipo: 'otro'
    },
    idField: 'resultado_id',
    repositoryKey: 'results',
    requiredCreateFields: ['tipo'],
    searchFields: ['metrica', 'conclusion'],
    titleField: 'metrica'
  },
  learnings: {
    defaults: {},
    idField: 'aprendizaje_id',
    repositoryKey: 'learnings',
    requiredCreateFields: ['origen', 'origen_id', 'descripcion'],
    searchFields: ['descripcion', 'que_funciono', 'que_no_funciono', 'recomendacion_futura'],
    titleField: 'descripcion'
  },
  trainings: {
    defaults: {
      estado: 'por_evaluar',
      moneda: 'COP',
      prioridad: 'media',
      tipo: 'curso'
    },
    idField: 'entrenamiento_id',
    repositoryKey: 'trainings',
    requiredCreateFields: ['titulo'],
    searchFields: ['titulo', 'objetivo', 'resultado_esperado', 'proveedor', 'notas', 'objetivo_relacionado', 'aplicacion'],
    statusField: 'estado',
    titleField: 'titulo'
  },
  documents: {
    defaults: {
      tipo: 'otro'
    },
    idField: 'documento_id',
    repositoryKey: 'documents',
    requiredCreateFields: ['titulo', 'tipo', 'entidad_tipo', 'entidad_id'],
    searchFields: ['titulo', 'tipo'],
    titleField: 'titulo'
  },
  relations: {
    defaults: {},
    idField: 'relacion_id',
    repositoryKey: 'relations',
    requiredCreateFields: ['entidad_a_tipo', 'entidad_a_id', 'relacion', 'entidad_b_tipo', 'entidad_b_id'],
    searchFields: ['relacion', 'notas'],
    titleField: 'relacion'
  }
};

export function isEntityRouteKey(value: string): value is EntityRouteKey {
  return value in entityRouteConfigs;
}
