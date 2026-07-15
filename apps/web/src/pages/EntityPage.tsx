import { AlertTriangle, ArrowUpRight, Loader2, Plus, Search, Undo2, X } from 'lucide-react';
import { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

import type { NavItem } from '../app/navigation';
import type { ConversionActionConfig } from '../components/entity/actions';
import { CloseProjectDialog } from '../components/entity/CloseProjectDialog';
import { EntityDetailCard } from '../components/entity/EntityDetailCard';
import { EntityFilters } from '../components/entity/EntityFilters';
import { PipelineBoard } from '../components/entity/PipelineBoard';
import { ProjectTaskBoard } from '../components/entity/ProjectTaskBoard';
import { SelectProjectDialog } from '../components/entity/SelectProjectDialog';
import { EntityFormPanel } from '../components/entity/EntityFormPanel';
import { EntityTable } from '../components/entity/EntityTable';
import { EntityWorkspace } from '../components/entity/EntityWorkspace';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import {
  buildPayload,
  buildRelationOptions,
  buildRelationTitleMap,
  createInitialForm,
  entityPageConfigs,
  filterRecords,
  relationConfigs,
  relationLoadKeys
} from '../entities/configs';
import {
  activeFilterCount,
  applyEntityFilters,
  dateFilterFields,
  emptyEntityFilters,
  facetFilterFields,
  relationFilterDefinitions,
  relationFilterOptions,
  type RelationRecordMap
} from '../entities/filtering';
import {
  archiveStates,
  entityEmptyCopy,
  entityLabels,
  entityRecordId,
  entityRecordPath,
  humanize,
  numberFieldNames,
  recordId,
  recordTitle,
  type RelatedRecords,
  type RelationKey
} from '../entities/meta';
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

type EntityPageProps = {
  entity: EntityKey;
  route: NavItem;
};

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
  const [relationTitles, setRelationTitles] = useState<
    Partial<Record<RelationKey, Record<string, string>>>
  >({});
  const [filterRelationRecords, setFilterRelationRecords] = useState<RelationRecordMap>({});
  const [filters, setFilters] = useState(emptyEntityFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [relatedRecords, setRelatedRecords] = useState<RelatedRecords>({});
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [workspaceAction, setWorkspaceAction] = useState<WorkspaceAction | null>(null);
  const [workspaceMessage, setWorkspaceMessage] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pendingConversion, setPendingConversion] = useState<ConversionActionConfig | null>(null);
  const [closingProject, setClosingProject] = useState<string | null>(null);
  const [relatedRefresh, setRelatedRefresh] = useState(0);
  const [viewMode, setViewMode] = useState<'board' | 'pipeline' | 'table'>('table');
  const [guideVisible, setGuideVisible] = useState(true);
  const [taskUndo, setTaskUndo] = useState<{
    id: string;
    previousStatus: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    setGuideVisible(localStorage.getItem(`startup-os-guide-${entity}`) !== 'hidden');
  }, [entity]);

  useEffect(() => {
    if (!taskUndo) return;
    const timeout = window.setTimeout(() => setTaskUndo(null), 8000);
    return () => window.clearTimeout(timeout);
  }, [taskUndo]);

  const relationKeys = useMemo(
    () =>
      Array.from(
        new Set(
          config.fields
            .flatMap((field) => [
              field.relation,
              ...Object.values(field.relationBy?.map ?? {})
            ])
            .filter((relation): relation is RelationKey => Boolean(relation))
        )
      ),
    [config]
  );
  const relationDefinitions = useMemo(() => relationFilterDefinitions(config), [config]);
  const relationKeysToLoad = useMemo(
    () =>
      Array.from(
        new Set([
          ...relationKeys,
          ...relationDefinitions.map((definition) => definition.key),
          ...(relationDefinitions.some((definition) => definition.viaProject)
            ? (['projects'] as RelationKey[])
            : [])
        ])
      ),
    [relationDefinitions, relationKeys]
  );
  const dateFields = useMemo(() => dateFilterFields(config), [config]);
  const facetFields = useMemo(() => facetFilterFields(config), [config]);
  const filterCount = activeFilterCount(filters);
  const activeStatus = config.views.find((view) => view.label === activeView)?.status;
  const filteredRecords = useMemo(() => {
    const base = filterRecords(records, config, search, activeStatus);

    return applyEntityFilters({
      config,
      dateFields,
      filters,
      records: base,
      relationDefinitions,
      relationRecords: filterRelationRecords
    });
  }, [
    activeStatus,
    config,
    dateFields,
    filterRelationRecords,
    filters,
    records,
    relationDefinitions,
    search
  ]);
  const relationControls = useMemo(
    () =>
      relationDefinitions.map((definition) => ({
        ...definition,
        options: relationFilterOptions(definition.key, filterRelationRecords[definition.key] ?? [])
      })),
    [filterRelationRecords, relationDefinitions]
  );
  const hasContextFilters =
    relationControls.length > 0 || facetFields.length > 0 || dateFields.length > 0;
  const showPipelineToggle = entity === 'opportunities';
  const showTaskBoardToggle = entity === 'tasks';
  const selectedRecord = useMemo(() => {
    const explicitRecord = records.find((record) => recordId(record, config) === selectedId);

    if (routeRecordId && explicitRecord) return explicitRecord;
    if (
      explicitRecord &&
      filteredRecords.some((record) => recordId(record, config) === selectedId)
    ) {
      return explicitRecord;
    }

    return filteredRecords[0] ?? null;
  }, [config, filteredRecords, records, routeRecordId, selectedId]);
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
    setRelationTitles({});
    setFilterRelationRecords({});

    if (relationKeysToLoad.length === 0) {
      return;
    }

    let cancelled = false;

    async function loadRelationOptions() {
      try {
        const entries = await Promise.all(
          relationKeysToLoad.map(async (relation) => {
            const relationConfig = relationConfigs[relation];
            const relationRecords = await fetchEntityRecords(relationConfig.entity);

            return [
              relation,
              buildRelationOptions(relation, relationRecords),
              buildRelationTitleMap(relation, relationRecords),
              relationRecords
            ] as const;
          })
        );

        if (!cancelled) {
          setRelationOptions(
            Object.fromEntries(entries.map(([relation, options]) => [relation, options]))
          );
          setRelationTitles(
            Object.fromEntries(entries.map(([relation, , titles]) => [relation, titles]))
          );
          setFilterRelationRecords(
            Object.fromEntries(entries.map(([relation, , , records]) => [relation, records]))
          );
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
  }, [relationKeysToLoad]);

  useEffect(() => {
    setFilters(emptyEntityFilters());
    setFiltersOpen(false);
  }, [entity]);

  useEffect(() => {
    setSelectedId(routeRecordId ?? null);
    setFormMode(null);
  }, [routeRecordId]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setFormMode('create');
      const nextValues = createInitialForm(config);
      const draft = searchParams.get('draft')?.trim() ?? '';

      if (draft) {
        const draftField = config.fields.find((field) => ['titulo', 'descripcion', 'nombre'].includes(field.name));
        if (draftField) nextValues[draftField.name] = draft;
      }

      setFormValues(nextValues);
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
  }, [currentSelectedId, entity, formMode, relatedRefresh]);

  async function handleCreateConnected(targetEntity: EntityKey, record: EntityRecord) {
    const payload: EntityRecord = {};

    for (const [key, value] of Object.entries(record)) {
      if (value === '' || value === undefined || value === null) {
        continue;
      }

      payload[key] =
        numberFieldNames.has(key) && typeof value === 'string' ? Number(value) : value;
    }

    setSaving(true);

    try {
      const created = await createEntityRecord(targetEntity, payload);

      if (entity === 'opportunities' && targetEntity === 'proposals' && currentSelectedId) {
        const updatedOpportunity = await updateEntityRecord(entity, currentSelectedId, {
          estado: 'propuesta_pendiente',
          propuesta_id: created.propuesta_id
        });

        setRecords((current) =>
          current.map((candidate) =>
            recordId(candidate, config) === currentSelectedId ? updatedOpportunity : candidate
          )
        );
      }
      setRelatedRefresh((current) => current + 1);
    } finally {
      setSaving(false);
    }
  }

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
      [field]: value,
      ...(field === 'tipo_origen' ? { origen_id: '' } : {})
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
      setClosingProject(currentSelectedId);

      return;
    }

    setPendingConversion(item);
  }

  async function runConversion(action: WorkspaceAction, payload?: Record<string, unknown>) {
    const targetId = action === 'close_project' ? closingProject ?? currentSelectedId : currentSelectedId;

    if (!targetId) {
      return;
    }

    setWorkspaceAction(action);
    setWorkspaceMessage(null);
    setError(null);

    try {
      const result = await runWorkspaceAction({
        action,
        entity,
        id: targetId,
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
      setClosingProject(null);

      if (action === 'close_project') {
        setWorkspaceMessage(
          result.learning
            ? 'Proyecto cerrado. Resultado y aprendizaje registrados.'
            : 'Proyecto cerrado. Resultado registrado.'
        );
      } else if (result.created && entityLabels[result.created.entity]) {
        navigate(entityRecordPath(result.created.entity, result.created.record));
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
      setClosingProject(null);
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

  async function handleStageChange(record: EntityRecord, stage: string) {
    const id = recordId(record, config);

    setSaving(true);
    setError(null);

    try {
      const updated = await updateEntityRecord(entity, id, { estado: stage });

      setRecords((current) =>
        current.map((candidate) => (recordId(candidate, config) === id ? updated : candidate))
      );
    } catch (stageError) {
      setError(
        stageError instanceof Error ? stageError.message : 'No se pudo actualizar la etapa.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleTaskStatusChange(task: EntityRecord, status: string) {
    const id = entityRecordId(task, 'tasks');

    if (!id) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updated = await updateEntityRecord('tasks', id, { estado: status });

      setRecords((current) =>
        current.map((candidate) =>
          entityRecordId(candidate, 'tasks') === id ? updated : candidate
        )
      );
      setRelatedRecords((current) => ({
        ...current,
        tasks: (current.tasks ?? []).map((candidate) =>
          entityRecordId(candidate, 'tasks') === id ? updated : candidate
        )
      }));
      setTaskUndo({
        id,
        previousStatus: String(task.estado ?? 'pendiente'),
        title: recordTitle(task, 'tasks')
      });
    } catch (statusError) {
      setError(
        statusError instanceof Error ? statusError.message : 'No se pudo mover la tarea.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function undoTaskStatusChange() {
    if (!taskUndo) return;

    setSaving(true);
    setError(null);
    try {
      const updated = await updateEntityRecord('tasks', taskUndo.id, {
        estado: taskUndo.previousStatus
      });
      setRecords((current) =>
        current.map((candidate) =>
          entityRecordId(candidate, 'tasks') === taskUndo.id ? updated : candidate
        )
      );
      setRelatedRecords((current) => ({
        ...current,
        tasks: (current.tasks ?? []).map((candidate) =>
          entityRecordId(candidate, 'tasks') === taskUndo.id ? updated : candidate
        )
      }));
      setTaskUndo(null);
    } catch (undoError) {
      setError(undoError instanceof Error ? undoError.message : 'No se pudo deshacer.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateSelectedRecord(patch: EntityRecord) {
    if (!currentSelectedId) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updated = await updateEntityRecord(entity, currentSelectedId, patch);

      setRecords((current) =>
        current.map((candidate) =>
          recordId(candidate, config) === currentSelectedId ? updated : candidate
        )
      );
    } catch (updateError) {
      const message = updateError instanceof Error ? updateError.message : 'No se pudo actualizar.';
      setError(message);
      throw updateError;
    } finally {
      setSaving(false);
    }
  }

  function resolveClientLabel(clientId: string) {
    return relationOptions.clients?.find((option) => option.value === clientId)?.label ?? '';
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

      {config.guide && guideVisible ? (
        <section className="entity-guide" aria-label={`Cómo usar ${route.label}`}>
          <div>
            <strong>{config.guide.purpose}</strong>
          </div>
          <div className="entity-guide-steps">
            {config.guide.steps.map((step) => (
              <span key={step}>{step}</span>
            ))}
          </div>
          <button
            aria-label={`Ocultar guía de ${route.label}`}
            className="entity-guide-dismiss"
            onClick={() => {
              localStorage.setItem(`startup-os-guide-${entity}`, 'hidden');
              setGuideVisible(false);
            }}
            type="button"
          >
            <X aria-hidden="true" size={15} />
          </button>
        </section>
      ) : null}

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
        {hasContextFilters ? (
          <EntityFilters
            activeCount={filterCount}
            dateFields={dateFields}
            facetFields={facetFields}
            filters={filters}
            onChange={setFilters}
            onClear={() => setFilters(emptyEntityFilters())}
            onToggle={() => setFiltersOpen((current) => !current)}
            open={filtersOpen}
            relationControls={relationControls}
          />
        ) : null}
        {showPipelineToggle || showTaskBoardToggle ? (
          <div className="entity-view-toggle" role="group" aria-label="Modo de vista">
            <button
              aria-pressed={viewMode === 'table'}
              className={viewMode === 'table' ? 'segment-tab segment-tab-active' : 'segment-tab'}
              onClick={() => setViewMode('table')}
              type="button"
            >
              Tabla
            </button>
            {showPipelineToggle ? (
              <button
                aria-pressed={viewMode === 'pipeline'}
                className={
                  viewMode === 'pipeline' ? 'segment-tab segment-tab-active' : 'segment-tab'
                }
                onClick={() => setViewMode('pipeline')}
                type="button"
              >
                Pipeline
              </button>
            ) : (
              <button
                aria-pressed={viewMode === 'board'}
                className={viewMode === 'board' ? 'segment-tab segment-tab-active' : 'segment-tab'}
                onClick={() => setViewMode('board')}
                type="button"
              >
                Kanban
              </button>
            )}
          </div>
        ) : null}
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

      {workspaceMessage ? (
        <div aria-live="polite" className="entity-success" role="status">
          {workspaceMessage}
        </div>
      ) : null}

      {taskUndo ? (
        <div aria-live="polite" className="undo-notice" role="status">
          <span>“{taskUndo.title}” actualizada.</span>
          <button disabled={saving} onClick={() => void undoTaskStatusChange()} type="button">
            <Undo2 aria-hidden="true" size={14} />
            Deshacer
          </button>
        </div>
      ) : null}

      {showPipelineToggle && viewMode === 'pipeline' ? (
        <article className="panel entity-pipeline-panel">
          {loading ? (
            <div className="entity-empty">
              <Loader2 aria-hidden="true" className="spin-icon" size={18} />
              <span>Cargando datos</span>
            </div>
          ) : (
            <PipelineBoard
              onOpenRecord={(record) => selectRecord(record)}
              onStageChange={(record, stage) => void handleStageChange(record, stage)}
              records={filteredRecords}
              resolveClientLabel={resolveClientLabel}
              saving={saving}
            />
          )}
        </article>
      ) : showTaskBoardToggle && viewMode === 'board' ? (
        <article className="panel entity-pipeline-panel">
          <ProjectTaskBoard
            group={{
              description: 'Todas las tareas filtradas, organizadas por estado.',
              emptyText: 'No hay tareas con los filtros actuales.',
              entity: 'tasks',
              label: 'Tareas',
              records: filteredRecords
            }}
            onOpenRecord={(_nextEntity, record) => selectRecord(record)}
            onStatusChange={(task, status) => void handleTaskStatusChange(task, status)}
            saving={saving}
          />
        </article>
      ) : (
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
            records.length === 0 ? (
              <div className="entity-empty entity-empty-module">
                <strong>{entityEmptyCopy[entity].title}</strong>
                <span>{entityEmptyCopy[entity].hint}</span>
                <button className="link-button" onClick={openCreateForm} type="button">
                  Crear {entityLabels[entity].singular.toLowerCase()}
                  <ArrowUpRight aria-hidden="true" size={14} />
                </button>
              </div>
            ) : (
              <div className="entity-empty">
                <span>Sin resultados con los filtros actuales</span>
              </div>
            )
          ) : (
            <EntityTable
              config={config}
              currentSelectedId={currentSelectedId}
              entityColumns={entityColumns}
              onRowKeyDown={handleRowKeyDown}
              onSelectRecord={selectRecord}
              onTaskStatusChange={(task, status) => void handleTaskStatusChange(task, status)}
              records={filteredRecords}
              relationTitles={relationTitles}
            />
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
            <EntityFormPanel
              config={config}
              formMode={formMode}
              formValues={formValues}
              onClose={() => setFormMode(null)}
              onFieldChange={handleFieldChange}
              onSubmit={handleSubmit}
              relationOptions={relationOptions}
              routeLabel={route.label}
              saving={saving}
            />
          ) : selectedRecord && isFocusedRecord ? (
            <EntityWorkspace
              config={config}
              entity={entity}
              onConvert={handleConvert}
              onCreateConnected={handleCreateConnected}
              onDelete={() => setConfirmingDelete(true)}
              onEdit={openEditForm}
              onOpenRecord={openConnectedRecord}
              onTaskStatusChange={(task, status) =>
                void handleTaskStatusChange(task, status)
              }
              onUpdateRecord={handleUpdateSelectedRecord}
              onWorkspaceAction={(action) => void handleWorkspaceAction(action)}
              record={selectedRecord}
              relatedLoading={relatedLoading}
              relatedRecords={relatedRecords}
              saving={saving}
              workspaceAction={workspaceAction}
            />
          ) : selectedRecord ? (
            <EntityDetailCard
              config={config}
              currentSelectedId={currentSelectedId}
              entity={entity}
              onDelete={() => setConfirmingDelete(true)}
              onEdit={openEditForm}
              onOpen={() => navigate(`${route.path}/${currentSelectedId}`)}
              onWorkspaceAction={(action) => void handleWorkspaceAction(action)}
              record={selectedRecord}
              saving={saving}
              workspaceAction={workspaceAction}
            />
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
      )}

      {config.canArchive !== false ? (
        <ConfirmDialog
          confirmLabel="Archivar"
          description={
            selectedRecord && archiveStates[entity]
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
      ) : null}

      {pendingConversion && pendingConversion.kind === 'confirm' ? (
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

      {pendingConversion && pendingConversion.kind === 'select-project' ? (
        <SelectProjectDialog
          description={pendingConversion.confirmDescription}
          onCancel={() => setPendingConversion(null)}
          onConfirm={(proyectoId) =>
            void runConversion(pendingConversion.action, { proyecto_id: proyectoId })
          }
          open
          pending={Boolean(workspaceAction)}
          title={pendingConversion.confirmTitle}
        />
      ) : null}

      <CloseProjectDialog
        onCancel={() => setClosingProject(null)}
        onSubmit={(payload) =>
          void runConversion('close_project', payload as unknown as Record<string, unknown>)
        }
        open={Boolean(closingProject)}
        pending={Boolean(workspaceAction)}
        projectTitle={selectedRecord ? recordTitle(selectedRecord, entity) : ''}
      />
    </section>
  );
}
