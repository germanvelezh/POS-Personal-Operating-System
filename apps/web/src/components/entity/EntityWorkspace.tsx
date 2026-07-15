import {
  ArrowUpRight,
  CheckCircle2,
  CircleDollarSign,
  Files,
  Loader2,
  Pencil,
  Trash2
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import {
  entityIcons,
  getStatusTone,
  humanize,
  recordId,
  recordStatus,
  recordTitle,
  sameId,
  type EntityPageConfig,
  type RelatedRecords
} from '../../entities/meta';
import type { EntityKey, EntityRecord } from '../../services/entities';
import type { WorkspaceAction } from '../../services/workspace';
import { Badge } from '../ui/Badge';
import {
  getConversionActions,
  getWorkspaceActions,
  type ConversionActionConfig
} from './actions';
import { ConnectionList } from './ConnectionList';
import { collectDocumentLinks, getConnectionGroups } from './connections';
import { DocumentsSection } from './DocumentsSection';
import { EntityDocumentLinks } from './EntityDocumentLinks';
import { EntityFactGrid } from './EntityFactGrid';
import { InlineCreateForm } from './InlineCreateForm';
import { ProjectTaskBoard } from './ProjectTaskBoard';
import { RecordActionList } from './RecordActionList';
import { ActivityTimeline } from './ActivityTimeline';
import { TaskActionList } from './TaskActionList';

export function EntityWorkspace({
  config,
  entity,
  onConvert,
  onCreateConnected,
  onDelete,
  onEdit,
  onOpenRecord,
  onTaskStatusChange,
  onUpdateRecord,
  onWorkspaceAction,
  record,
  relatedLoading,
  relatedRecords,
  saving,
  workspaceAction
}: {
  config: EntityPageConfig;
  entity: EntityKey;
  onConvert: (item: ConversionActionConfig) => void;
  onCreateConnected: (entity: EntityKey, record: EntityRecord) => Promise<void>;
  onDelete: () => void;
  onEdit: (record: EntityRecord) => void;
  onOpenRecord: (entity: EntityKey, record: EntityRecord) => void;
  onTaskStatusChange: (task: EntityRecord, status: string) => void;
  onUpdateRecord: (patch: EntityRecord) => Promise<void>;
  onWorkspaceAction: (action: WorkspaceAction) => void;
  record: EntityRecord;
  relatedLoading: boolean;
  relatedRecords: RelatedRecords;
  saving: boolean;
  workspaceAction: WorkspaceAction | null;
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
  const validationDecision = String(record.decision ?? '').trim();
  const validationImpact =
    validationDecision === 'continuar'
      ? 'La evidencia permite avanzar con el registro de origen.'
      : validationDecision === 'convertir'
        ? 'La evidencia recomienda convertir el origen en una iniciativa ejecutable.'
        : validationDecision === 'pausar'
          ? 'El origen queda en pausa hasta reunir nueva evidencia.'
          : validationDecision === 'descartar'
            ? 'La hipótesis no justifica continuar; conserva el aprendizaje y cierra el ciclo.'
            : 'Registra resultado y decisión para que la validación produzca una acción concreta.';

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
          {entity === 'tasks' && String(record.estado ?? '') !== 'terminada' ? (
            <button
              className="button button-primary"
              disabled={saving}
              onClick={() => void onUpdateRecord({ estado: 'terminada' })}
              type="button"
            >
              <CheckCircle2 aria-hidden="true" size={14} />
              Completar tarea
            </button>
          ) : null}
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

      {entity === 'validations' ? (
        <section className="validation-outcome" aria-label="Resultado de la validación">
          <div>
            <span>Decisión</span>
            <Badge tone={validationDecision === 'descartar' ? 'danger' : validationDecision ? 'success' : 'warning'}>
              {validationDecision ? humanize(validationDecision) : 'Pendiente'}
            </Badge>
          </div>
          <strong>{validationImpact}</strong>
          {record.criterio_exito ? <p>Criterio: {String(record.criterio_exito)}</p> : null}
          {record.resultado ? <p>Resultado: {String(record.resultado)}</p> : null}
        </section>
      ) : null}

      {entity === 'tasks' ? (
        <TaskActionList onUpdate={onUpdateRecord} record={record} saving={saving} />
      ) : (
        <RecordActionList entity={entity} parentId={currentId} />
      )}

      {entity === 'clients' || entity === 'projects' || entity === 'opportunities' ? (
        <ActivityTimeline parentId={currentId} />
      ) : null}

      <EntityFactGrid config={config} record={record} relatedRecords={relatedRecords} />
      <EntityDocumentLinks links={documentLinks} />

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
        <ProjectTaskBoard
          group={activeGroup}
          onOpenRecord={onOpenRecord}
          onStatusChange={onTaskStatusChange}
          saving={saving}
        />
      ) : activeGroup ? (
        <>
          {activeGroup.entity === 'milestones' && entity === 'projects' ? (
            <InlineCreateForm
              fields={[
                { label: 'Título del hito', name: 'titulo', required: true, type: 'text' },
                { label: 'Fecha compromiso', name: 'fecha_compromiso', type: 'date' }
              ]}
              onSubmit={(values) =>
                onCreateConnected('milestones', { ...values, proyecto_id: currentId })
              }
              pending={saving}
              submitLabel="Agregar hito"
            />
          ) : null}
          {activeGroup.entity === 'payments' && entity === 'invoices' ? (
            <InlineCreateForm
              fields={[
                { label: 'Valor pagado', name: 'valor_pagado', required: true, type: 'number' },
                { label: 'Fecha de pago', name: 'fecha_pago', type: 'date' },
                { label: 'Método de pago', name: 'metodo_pago', type: 'text' }
              ]}
              onSubmit={(values) =>
                onCreateConnected('payments', {
                  ...values,
                  cliente_id: String(record.cliente_id ?? ''),
                  factura_id: currentId
                })
              }
              pending={saving}
              submitLabel="Registrar pago"
            />
          ) : null}
          {activeGroup.entity === 'proposals' && entity === 'opportunities' ? (
            <InlineCreateForm
              fields={[
                { label: 'Título de la propuesta', name: 'titulo', required: true, type: 'text' },
                { label: 'Precio', name: 'precio', type: 'number' }
              ]}
              onSubmit={(values) =>
                onCreateConnected('proposals', {
                  ...values,
                  cliente_id: String(record.cliente_id ?? ''),
                  oportunidad_id: currentId
                })
              }
              pending={saving}
              submitLabel="Crear propuesta"
            />
          ) : null}
          {activeGroup.entity === 'research' && ['clients', 'ideas', 'needs', 'opportunities', 'projects'].includes(entity) ? (
            <InlineCreateForm
              fields={[
                { label: 'Título de la investigación', name: 'titulo', required: true, type: 'text' },
                {
                  label: 'Propósito',
                  name: 'proposito',
                  options: [
                    { label: 'Explorar', value: 'explorar' },
                    { label: 'Validar', value: 'validar' },
                    { label: 'Mejorar', value: 'mejorar' },
                    { label: 'Decidir', value: 'decidir' }
                  ],
                  required: true,
                  type: 'select'
                }
              ]}
              onSubmit={(values) =>
                onCreateConnected('research', {
                  ...values,
                  cliente_id: String(record.cliente_id ?? ''),
                  origen_id: currentId,
                  tipo_origen:
                    entity === 'clients'
                      ? 'cliente'
                      : entity === 'ideas'
                        ? 'idea'
                        : entity === 'needs'
                          ? 'necesidad'
                          : entity === 'opportunities'
                            ? 'oportunidad'
                            : 'proyecto'
                })
              }
              pending={saving}
              submitLabel="Crear investigación"
            />
          ) : null}
          {activeGroup.entity === 'validations' && ['ideas', 'projects', 'research', 'opportunities'].includes(entity) ? (
            <InlineCreateForm
              fields={[
                { label: 'Hipótesis', name: 'hipotesis', required: true, type: 'text' },
                { label: 'Criterio de éxito', name: 'criterio_exito', required: true, type: 'text' },
                {
                  label: 'Método',
                  name: 'metodo',
                  options: [
                    { label: 'Entrevista', value: 'entrevista' },
                    { label: 'Prototipo', value: 'prototipo' },
                    { label: 'Prueba interna', value: 'prueba_interna' },
                    { label: 'Prueba cliente', value: 'prueba_cliente' },
                    { label: 'Venta real', value: 'venta_real' }
                  ],
                  required: true,
                  type: 'select'
                }
              ]}
              onSubmit={(values) =>
                onCreateConnected('validations', {
                  ...values,
                  origen_id: currentId,
                  tipo_origen:
                    entity === 'research'
                      ? 'investigacion'
                      : entity === 'opportunities'
                        ? 'oportunidad'
                        : entity === 'projects'
                          ? 'proyecto'
                          : 'idea'
                })
              }
              pending={saving}
              submitLabel="Crear validación"
            />
          ) : null}
          <ConnectionList
            group={activeGroup}
            onOpenRecord={onOpenRecord}
            onTaskStatusChange={onTaskStatusChange}
            saving={saving}
          />
        </>
      ) : null}

      {config.canArchive !== false ? (
        <button className="danger-link" disabled={saving} onClick={onDelete} type="button">
          <Trash2 aria-hidden="true" size={14} />
          Archivar
        </button>
      ) : null}
    </div>
  );
}
