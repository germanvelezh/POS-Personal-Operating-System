import { entityPageConfigs, relationLoadKeys } from '../../entities/configs';
import {
  entityLabels,
  hasValue,
  isOpenTask,
  recordId,
  recordTitle,
  sameId,
  type EntityPageConfig,
  type RelatedRecords
} from '../../entities/meta';
import type { EntityKey, EntityRecord } from '../../services/entities';

export type ConnectionGroup = {
  description: string;
  emptyText: string;
  entity: EntityKey;
  label: string;
  records: EntityRecord[];
};

export type DocumentLink = {
  label: string;
  source: string;
  url: string;
};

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
  const contacts = (relatedRecords.contacts ?? []).filter((contact) =>
    sameId(contact, 'cliente_id', clientId)
  );
  const projects = (relatedRecords.projects ?? []).filter((project) =>
    sameId(project, 'cliente_id', clientId)
  );
  const projectIds = new Set(projects.map((project) => String(project.proyecto_id ?? '')));
  const ideas = (relatedRecords.ideas ?? []).filter((idea) =>
    sameId(idea, 'cliente_id', clientId)
  );
  const needs = (relatedRecords.needs ?? []).filter((need) =>
    sameId(need, 'cliente_id', clientId)
  );
  const research = (relatedRecords.research ?? []).filter((item) =>
    sameId(item, 'cliente_id', clientId)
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
  const results = (relatedRecords.results ?? []).filter((result) =>
    sameId(result, 'cliente_id', clientId)
  );
  const learnings = (relatedRecords.learnings ?? []).filter(
    (learning) =>
      sameId(learning, 'origen', 'cliente') && sameId(learning, 'origen_id', clientId)
  );

  return [
    getConnectionGroup(
      'contacts',
      contacts,
      'Personas de contacto del cliente con rol e influencia.',
      'Este cliente todavía no tiene contactos registrados.'
    ),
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
      'needs',
      needs,
      'Necesidades y dolores detectados en este cliente.',
      'Este cliente todavía no tiene necesidades registradas.'
    ),
    getConnectionGroup(
      'research',
      research,
      'Investigaciones realizadas sobre este cliente o su mercado.',
      'Este cliente todavía no tiene investigaciones.'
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
    ),
    getConnectionGroup(
      'results',
      results,
      'Resultados medidos sobre proyectos y trabajo con este cliente.',
      'Este cliente todavía no tiene resultados registrados.'
    ),
    getConnectionGroup(
      'learnings',
      learnings,
      'Aprendizajes capturados desde la relación con este cliente.',
      'Este cliente todavía no tiene aprendizajes registrados.'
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
  const milestones = (relatedRecords.milestones ?? []).filter((milestone) =>
    sameId(milestone, 'proyecto_id', projectId)
  );
  const needs = (relatedRecords.needs ?? []).filter((need) =>
    sameId(need, 'proyecto_id', projectId)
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
  const research = (relatedRecords.research ?? []).filter(
    (item) => sameId(item, 'tipo_origen', 'proyecto') && sameId(item, 'origen_id', projectId)
  );
  const validations = (relatedRecords.validations ?? []).filter(
    (item) => sameId(item, 'tipo_origen', 'proyecto') && sameId(item, 'origen_id', projectId)
  );

  return [
    getConnectionGroup(
      'tasks',
      tasks,
      'Tablero operativo del proyecto por estado.',
      'Este proyecto todavía no tiene tareas.'
    ),
    getConnectionGroup(
      'milestones',
      milestones,
      'Hitos comprometidos del proyecto con fecha y facturación.',
      'Este proyecto todavía no tiene hitos.'
    ),
    getConnectionGroup(
      'needs',
      needs,
      'Necesidades y dolores detectados durante el proyecto.',
      'Este proyecto todavía no tiene necesidades registradas.'
    ),
    getConnectionGroup(
      'research',
      research,
      'Investigaciones para mejorar o decidir sobre el proyecto.',
      'Este proyecto todavía no tiene investigaciones.'
    ),
    getConnectionGroup(
      'validations',
      validations,
      'Hipótesis y pruebas vinculadas al proyecto.',
      'Este proyecto todavía no tiene validaciones.'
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
      const relatedConfig = entityPageConfigs[relatedEntity];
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
          sameId(candidate, config.idField, currentId) ||
          sameId(candidate, relatedConfig.idField, record[relatedConfig.idField]) ||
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

function ideaConnectionGroups(record: EntityRecord, relatedRecords: RelatedRecords) {
  const ideaId = record.idea_id;
  const clientId = record.cliente_id;
  const projectId = record.proyecto_id;
  const clients = (relatedRecords.clients ?? []).filter((client) =>
    sameId(client, 'cliente_id', clientId)
  );
  const projects = (relatedRecords.projects ?? []).filter(
    (project) =>
      sameId(project, 'proyecto_id', projectId) ||
      (sameId(project, 'origen', 'idea') && sameId(project, 'origen_id', ideaId))
  );
  const opportunities = (relatedRecords.opportunities ?? []).filter(
    (opportunity) =>
      sameId(opportunity, 'oportunidad_id', record.oportunidad_id) ||
      (sameId(opportunity, 'origen', 'idea') && sameId(opportunity, 'origen_id', ideaId))
  );
  const tasks = (relatedRecords.tasks ?? []).filter(
    (task) =>
      isOpenTask(task) &&
      (sameId(task, 'cliente_id', clientId) || sameId(task, 'proyecto_id', projectId))
  );
  const validations = (relatedRecords.validations ?? []).filter(
    (validation) =>
      sameId(validation, 'tipo_origen', 'idea') && sameId(validation, 'origen_id', ideaId)
  );
  const research = (relatedRecords.research ?? []).filter(
    (item) => sameId(item, 'tipo_origen', 'idea') && sameId(item, 'origen_id', ideaId)
  );

  return [
    getConnectionGroup(
      'validations',
      validations,
      'Evidencia y experimentos que validan esta idea.',
      'Esta idea todavía no tiene validaciones.'
    ),
    getConnectionGroup(
      'research',
      research,
      'Investigaciones que profundizan esta idea.',
      'Esta idea todavía no tiene investigaciones.'
    ),
    getConnectionGroup(
      'clients',
      clients,
      'Cliente conectado a la idea.',
      'No se pudo resolver el cliente conectado.'
    ),
    getConnectionGroup(
      'projects',
      projects,
      'Proyectos nacidos de esta idea o conectados a ella.',
      'Esta idea todavía no tiene proyectos conectados.'
    ),
    getConnectionGroup(
      'opportunities',
      opportunities,
      'Oportunidades comerciales nacidas de esta idea.',
      'Esta idea todavía no tiene oportunidades conectadas.'
    ),
    getConnectionGroup(
      'tasks',
      tasks,
      'Tareas abiertas del cliente o proyecto de la idea.',
      'No hay tareas abiertas conectadas.'
    )
  ];
}

function invoiceConnectionGroups(record: EntityRecord, relatedRecords: RelatedRecords) {
  const invoiceId = record.factura_id;
  const clientId = record.cliente_id;
  const projectId = record.proyecto_id;
  const payments = (relatedRecords.payments ?? []).filter((payment) =>
    sameId(payment, 'factura_id', invoiceId)
  );
  const clients = (relatedRecords.clients ?? []).filter((client) =>
    sameId(client, 'cliente_id', clientId)
  );
  const projects = (relatedRecords.projects ?? []).filter((project) =>
    sameId(project, 'proyecto_id', projectId)
  );

  return [
    getConnectionGroup(
      'payments',
      payments,
      'Pagos y abonos registrados sobre esta factura.',
      'Esta factura todavía no tiene pagos registrados.'
    ),
    getConnectionGroup(
      'clients',
      clients,
      'Cliente responsable del pago.',
      'No se pudo resolver el cliente conectado.'
    ),
    getConnectionGroup(
      'projects',
      projects,
      'Proyecto que origina esta factura.',
      'Esta factura no está conectada a un proyecto.'
    )
  ];
}

export function getConnectionGroups(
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

  if (entity === 'ideas') {
    return ideaConnectionGroups(record, relatedRecords);
  }

  if (entity === 'invoices') {
    return invoiceConnectionGroups(record, relatedRecords);
  }

  return genericConnectionGroups(entity, record, relatedRecords);
}

export function collectDocumentLinks(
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
