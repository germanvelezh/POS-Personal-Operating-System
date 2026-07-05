import { entityRouteConfigs } from '../entities/config.js';
import type { EntityRepositories } from '../repositories/entityRepositories.js';

const conversionActions = [
  'close_project',
  'convert_idea_to_opportunity',
  'convert_idea_to_project',
  'convert_need_to_idea',
  'convert_need_to_opportunity',
  'convert_need_to_project',
  'convert_need_to_task',
  'create_project_from_opportunity'
] as const;

export type ConversionAction = (typeof conversionActions)[number];

export function isConversionAction(value: string): value is ConversionAction {
  return (conversionActions as readonly string[]).includes(value);
}

export class ConversionHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = 'ConversionHttpError';
  }
}

type ConversionInput = {
  action: ConversionAction;
  id: string;
  payload?: Record<string, unknown>;
};

export type ConversionOptions = {
  prepareProjectFolder?: (payload: {
    cliente_id?: unknown;
    titulo?: unknown;
  }) => Promise<Record<string, unknown>>;
};

type ConversionTargetEntity = 'ideas' | 'opportunities' | 'projects' | 'results' | 'tasks';

type ConversionResult = {
  action: ConversionAction;
  created: { entity: ConversionTargetEntity; record: Record<string, unknown> };
  learning?: Record<string, unknown>;
  record: Record<string, unknown>;
  relation: Record<string, unknown>;
};

const ACTOR = 'Germán';

function asText(value: unknown) {
  return String(value ?? '').trim();
}

function asRecord(value: unknown) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function validationError(message: string) {
  return new ConversionHttpError(400, 'validation_failed', message);
}

function alreadyConvertedError(message: string) {
  return new ConversionHttpError(409, 'already_converted', message);
}

function conversionIncompleteError(
  error: unknown,
  created: Array<{ entity: string; id: string }>
) {
  const detail = error instanceof Error ? error.message : 'Error desconocido.';
  const references = created.map((item) => `${item.entity}/${item.id}`).join(', ');

  return new Error(
    `La conversión quedó incompleta pero ya se creó: ${references}. Reconcilia el registro origen manualmente. Detalle: ${detail}`
  );
}

function assertNotConverted(label: 'idea' | 'necesidad', id: string, estado: string) {
  if (estado.startsWith('convertida')) {
    throw alreadyConvertedError(`La ${label} ${id} ya fue convertida (estado actual: ${estado}).`);
  }
}

async function getInternalClientId(repositories: EntityRepositories) {
  const config = await repositories.configuration.get('CLIENTE_INTERNO_ID');
  const value = asText(config.valor);

  if (!value) {
    throw new Error('No se encontró CLIENTE_INTERNO_ID. Ejecuta Inicializar sistema.');
  }

  return value;
}

async function recordConversion({
  from,
  repositories,
  to
}: {
  from: { id: string; tipo: string };
  repositories: EntityRepositories;
  to: { id: string; tipo: string };
}) {
  return (await repositories.relations.create(
    {
      entidad_a_id: from.id,
      entidad_a_tipo: from.tipo,
      entidad_b_id: to.id,
      entidad_b_tipo: to.tipo,
      relacion: 'convertido_en'
    },
    { actor: ACTOR }
  )) as Record<string, unknown>;
}

async function finalizeConversion({
  action,
  created,
  repositories,
  source,
  target
}: {
  action: ConversionAction;
  created: Record<string, unknown>;
  repositories: EntityRepositories;
  source: { entity: string; id: string; update: () => Promise<Record<string, unknown>> };
  target: { entity: ConversionTargetEntity; id: string };
}): Promise<ConversionResult> {
  try {
    const record = await source.update();
    const relation = await recordConversion({
      from: { id: source.id, tipo: source.entity },
      repositories,
      to: { id: target.id, tipo: target.entity }
    });

    return {
      action,
      created: { entity: target.entity, record: created },
      record,
      relation
    };
  } catch (error) {
    throw conversionIncompleteError(error, [{ entity: target.entity, id: target.id }]);
  }
}

async function prepareFolderFields(
  options: ConversionOptions,
  payload: { cliente_id?: unknown; titulo?: unknown }
) {
  return (await options.prepareProjectFolder?.(payload)) ?? {};
}

async function convertIdeaToProject(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>,
  options: ConversionOptions
): Promise<ConversionResult> {
  const idea = await repositories.ideas.get(id);

  assertNotConverted('idea', id, asText(idea.estado));

  const titulo = asText(payload.titulo) || asText(idea.titulo);
  const project = (await repositories.projects.create(
    {
      ...entityRouteConfigs.projects.defaults,
      ...(await prepareFolderFields(options, { cliente_id: idea.cliente_id, titulo })),
      cliente_id: asText(idea.cliente_id),
      origen: 'idea',
      origen_id: id,
      titulo
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const projectId = asText(project.proyecto_id);

  return finalizeConversion({
    action: 'convert_idea_to_project',
    created: project,
    repositories,
    source: {
      entity: 'ideas',
      id,
      update: async () =>
        (await repositories.ideas.update(
          id,
          { estado: 'convertida_proyecto', proyecto_id: projectId },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'projects', id: projectId }
  });
}

async function convertIdeaToOpportunity(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>
): Promise<ConversionResult> {
  const idea = await repositories.ideas.get(id);

  assertNotConverted('idea', id, asText(idea.estado));

  const opportunity = (await repositories.opportunities.create(
    {
      ...entityRouteConfigs.opportunities.defaults,
      cliente_id: asText(idea.cliente_id),
      origen: 'idea',
      origen_id: id,
      titulo: asText(payload.titulo) || asText(idea.titulo)
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const opportunityId = asText(opportunity.oportunidad_id);

  return finalizeConversion({
    action: 'convert_idea_to_opportunity',
    created: opportunity,
    repositories,
    source: {
      entity: 'ideas',
      id,
      update: async () =>
        (await repositories.ideas.update(
          id,
          { estado: 'convertida_oportunidad', oportunidad_id: opportunityId },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'opportunities', id: opportunityId }
  });
}

async function convertNeedToIdea(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>
): Promise<ConversionResult> {
  const need = await repositories.needs.get(id);

  assertNotConverted('necesidad', id, asText(need.estado));

  const clientId = asText(need.cliente_id) || (await getInternalClientId(repositories));
  const idea = (await repositories.ideas.create(
    {
      ...entityRouteConfigs.ideas.defaults,
      cliente_id: clientId,
      descripcion: asText(need.descripcion),
      necesidad_id: id,
      origen: 'necesidad',
      titulo: asText(payload.titulo) || asText(need.descripcion)
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const ideaId = asText(idea.idea_id);

  return finalizeConversion({
    action: 'convert_need_to_idea',
    created: idea,
    repositories,
    source: {
      entity: 'needs',
      id,
      update: async () =>
        (await repositories.needs.update(
          id,
          { estado: 'convertida_idea' },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'ideas', id: ideaId }
  });
}

async function convertNeedToOpportunity(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>
): Promise<ConversionResult> {
  const need = await repositories.needs.get(id);

  assertNotConverted('necesidad', id, asText(need.estado));

  const clientId = asText(need.cliente_id) || (await getInternalClientId(repositories));
  const opportunity = (await repositories.opportunities.create(
    {
      ...entityRouteConfigs.opportunities.defaults,
      cliente_id: clientId,
      origen: 'necesidad',
      origen_id: id,
      titulo: asText(payload.titulo) || asText(need.descripcion)
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const opportunityId = asText(opportunity.oportunidad_id);

  return finalizeConversion({
    action: 'convert_need_to_opportunity',
    created: opportunity,
    repositories,
    source: {
      entity: 'needs',
      id,
      update: async () =>
        (await repositories.needs.update(
          id,
          { estado: 'convertida_oportunidad' },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'opportunities', id: opportunityId }
  });
}

async function convertNeedToTask(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>
): Promise<ConversionResult> {
  const projectId = asText(payload.proyecto_id);

  if (!projectId) {
    throw validationError('Falta proyecto_id: indica el proyecto donde se creará la tarea.');
  }

  const need = await repositories.needs.get(id);

  assertNotConverted('necesidad', id, asText(need.estado));

  const task = (await repositories.tasks.create(
    {
      ...entityRouteConfigs.tasks.defaults,
      proyecto_id: projectId,
      titulo: asText(payload.titulo) || asText(need.descripcion)
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const taskId = asText(task.tarea_id);

  return finalizeConversion({
    action: 'convert_need_to_task',
    created: task,
    repositories,
    source: {
      entity: 'needs',
      id,
      update: async () =>
        (await repositories.needs.update(
          id,
          { estado: 'convertida_tarea' },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'tasks', id: taskId }
  });
}

async function convertNeedToProject(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>,
  options: ConversionOptions
): Promise<ConversionResult> {
  const need = await repositories.needs.get(id);

  assertNotConverted('necesidad', id, asText(need.estado));

  const clientId = asText(need.cliente_id) || (await getInternalClientId(repositories));
  const titulo = asText(payload.titulo) || asText(need.descripcion);
  const project = (await repositories.projects.create(
    {
      ...entityRouteConfigs.projects.defaults,
      ...(await prepareFolderFields(options, { cliente_id: clientId, titulo })),
      cliente_id: clientId,
      origen: 'necesidad',
      origen_id: id,
      titulo
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const projectId = asText(project.proyecto_id);

  return finalizeConversion({
    action: 'convert_need_to_project',
    created: project,
    repositories,
    source: {
      entity: 'needs',
      id,
      update: async () =>
        (await repositories.needs.update(
          id,
          { estado: 'convertida_proyecto' },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'projects', id: projectId }
  });
}

async function createProjectFromOpportunity(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>,
  options: ConversionOptions
): Promise<ConversionResult> {
  const opportunity = await repositories.opportunities.get(id);
  const existingProjectId = asText(opportunity.proyecto_id);

  if (existingProjectId) {
    throw alreadyConvertedError(
      `La oportunidad ${id} ya tiene un proyecto creado (${existingProjectId}).`
    );
  }

  const modalidad = asText((opportunity as Record<string, unknown>).modalidad_facturacion);
  const titulo = asText(payload.titulo) || asText(opportunity.titulo);
  const project = (await repositories.projects.create(
    {
      ...entityRouteConfigs.projects.defaults,
      ...(modalidad ? { modalidad_facturacion: modalidad } : {}),
      ...(await prepareFolderFields(options, { cliente_id: opportunity.cliente_id, titulo })),
      cliente_id: asText(opportunity.cliente_id),
      facturable: true,
      origen: 'oportunidad',
      origen_id: id,
      titulo
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const projectId = asText(project.proyecto_id);

  return finalizeConversion({
    action: 'create_project_from_opportunity',
    created: project,
    repositories,
    source: {
      entity: 'opportunities',
      id,
      update: async () =>
        (await repositories.opportunities.update(
          id,
          { estado: 'ganada', proyecto_id: projectId },
          { actor: ACTOR }
        )) as Record<string, unknown>
    },
    target: { entity: 'projects', id: projectId }
  });
}

async function closeProject(
  repositories: EntityRepositories,
  id: string,
  payload: Record<string, unknown>
): Promise<ConversionResult> {
  const resultado = asRecord(payload.resultado);

  if (!asText(resultado.tipo)) {
    throw validationError('El cierre de proyecto requiere un resultado con tipo.');
  }

  const aprendizaje =
    payload.aprendizaje === undefined || payload.aprendizaje === null
      ? null
      : asRecord(payload.aprendizaje);

  if (aprendizaje && !asText(aprendizaje.descripcion)) {
    throw validationError('El aprendizaje del cierre requiere descripcion.');
  }

  const project = await repositories.projects.get(id);

  if (asText(project.estado) === 'cerrado') {
    throw alreadyConvertedError(`El proyecto ${id} ya está cerrado.`);
  }

  const result = (await repositories.results.create(
    {
      cliente_id: asText(project.cliente_id),
      conclusion: asText(resultado.conclusion),
      metrica: asText(resultado.metrica),
      proyecto_id: id,
      tipo: asText(resultado.tipo),
      valor_esperado: asText(resultado.valor_esperado),
      valor_real: asText(resultado.valor_real)
    } as never,
    { actor: ACTOR }
  )) as Record<string, unknown>;
  const resultId = asText(result.resultado_id);
  const createdReferences = [{ entity: 'results', id: resultId }];

  try {
    const learning = aprendizaje
      ? ((await repositories.learnings.create(
          {
            descripcion: asText(aprendizaje.descripcion),
            origen: 'proyecto',
            origen_id: id,
            que_funciono: asText(aprendizaje.que_funciono),
            que_no_funciono: asText(aprendizaje.que_no_funciono),
            recomendacion_futura: asText(aprendizaje.recomendacion_futura)
          },
          { actor: ACTOR }
        )) as Record<string, unknown>)
      : null;

    if (learning) {
      createdReferences.push({ entity: 'learnings', id: asText(learning.aprendizaje_id) });
    }

    const record = (await repositories.projects.update(
      id,
      { estado: 'cerrado' },
      { actor: ACTOR }
    )) as Record<string, unknown>;
    const relation = await recordConversion({
      from: { id, tipo: 'projects' },
      repositories,
      to: { id: resultId, tipo: 'results' }
    });

    if (learning) {
      await recordConversion({
        from: { id, tipo: 'projects' },
        repositories,
        to: { id: asText(learning.aprendizaje_id), tipo: 'learnings' }
      });
    }

    return {
      action: 'close_project',
      created: { entity: 'results', record: result },
      record,
      relation,
      ...(learning ? { learning } : {})
    };
  } catch (error) {
    throw conversionIncompleteError(error, createdReferences);
  }
}

export async function runConversionAction(
  input: ConversionInput,
  repositories: EntityRepositories,
  options: ConversionOptions = {}
): Promise<ConversionResult> {
  const payload = asRecord(input.payload);

  if (input.action === 'convert_idea_to_project') {
    return convertIdeaToProject(repositories, input.id, payload, options);
  }

  if (input.action === 'convert_idea_to_opportunity') {
    return convertIdeaToOpportunity(repositories, input.id, payload);
  }

  if (input.action === 'convert_need_to_idea') {
    return convertNeedToIdea(repositories, input.id, payload);
  }

  if (input.action === 'convert_need_to_opportunity') {
    return convertNeedToOpportunity(repositories, input.id, payload);
  }

  if (input.action === 'convert_need_to_task') {
    return convertNeedToTask(repositories, input.id, payload);
  }

  if (input.action === 'convert_need_to_project') {
    return convertNeedToProject(repositories, input.id, payload, options);
  }

  if (input.action === 'create_project_from_opportunity') {
    return createProjectFromOpportunity(repositories, input.id, payload, options);
  }

  return closeProject(repositories, input.id, payload);
}
