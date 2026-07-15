import { ArrowRight, CornerDownLeft, Plus, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  fetchEntityRecords,
  type EntityKey,
  type EntityRecord
} from '../../services/entities';
import { entityLabels, entityRecordPath, recordTitle } from '../../entities/meta';

const paletteEntities: EntityKey[] = [
  'clients',
  'contacts',
  'ideas',
  'needs',
  'research',
  'validations',
  'opportunities',
  'contracts',
  'projects',
  'tasks',
  'invoices',
  'payments',
  'results',
  'learnings',
  'trainings'
];

type PaletteCommand = {
  key: string;
  group: 'Acciones' | 'Registros';
  label: string;
  hint: string;
  to: string;
  icon: 'create' | 'go' | 'record';
};

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recordsByEntity, setRecordsByEntity] = useState<
    Partial<Record<EntityKey, EntityRecord[]>>
  >({});

  useEffect(() => {
    if (!open) {
      return;
    }

    setQuery('');
    setActiveIndex(0);
    inputRef.current?.focus();

    let cancelled = false;

    void Promise.all(
      paletteEntities.map(async (entity) => {
        try {
          return [entity, await fetchEntityRecords(entity)] as const;
        } catch {
          return [entity, []] as const;
        }
      })
    ).then((entries) => {
      if (!cancelled) {
        setRecordsByEntity(Object.fromEntries(entries));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [open]);

  const commands = useMemo(() => {
    const needle = normalize(query.trim());
    const actions: PaletteCommand[] = [];
    const records: PaletteCommand[] = [];

    for (const entity of paletteEntities) {
      const meta = entityLabels[entity];
      const createCommand: PaletteCommand = {
        key: `create-${entity}`,
        group: 'Acciones',
        label: `Crear ${meta.singular.toLowerCase()}`,
        hint: meta.label,
        to: `${meta.path}?new=1`,
        icon: 'create'
      };
      const goCommand: PaletteCommand = {
        key: `go-${entity}`,
        group: 'Acciones',
        label: `Ir a ${meta.label.toLowerCase()}`,
        hint: 'Módulo',
        to: meta.path,
        icon: 'go'
      };

      for (const command of [createCommand, goCommand]) {
        if (!needle || normalize(command.label).includes(needle)) {
          actions.push(command);
        }
      }

      for (const record of recordsByEntity[entity] ?? []) {
        const title = recordTitle(record, entity);
        const path = entityRecordPath(entity, record);
        const id = path.split('/').pop() ?? '';

        if (needle && !normalize(`${title} ${id}`).includes(needle)) {
          continue;
        }

        records.push({
          key: `record-${entity}-${id}`,
          group: 'Registros',
          label: title,
          hint: `${meta.singular} · ${id}`,
          to: path,
          icon: 'record'
        });
      }
    }

    return [...(needle ? records.slice(0, 8) : []), ...actions.slice(0, needle ? 6 : 12)];
  }, [query, recordsByEntity]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) {
    return null;
  }

  function runCommand(command: PaletteCommand | undefined) {
    if (!command) {
      return;
    }

    onClose();
    navigate(command.to);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      onClose();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, commands.length - 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      runCommand(commands[activeIndex]);
    }
  }

  let lastGroup: string | null = null;

  return (
    <div className="modal-backdrop modal-backdrop-top" role="presentation">
      <section
        aria-label="Buscador global"
        aria-modal="true"
        className="command-palette"
        onKeyDown={handleKeyDown}
        role="dialog"
      >
        <label className="command-palette-input">
          <Search aria-hidden="true" size={16} />
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar registros o acciones…"
            ref={inputRef}
            type="search"
            value={query}
          />
          <kbd>Esc</kbd>
        </label>

        <div className="command-palette-results" role="listbox">
          {commands.length === 0 ? (
            <p className="command-palette-empty">Sin resultados para “{query}”.</p>
          ) : (
            commands.map((command, index) => {
              const showGroup = command.group !== lastGroup;
              lastGroup = command.group;

              return (
                <div key={command.key}>
                  {showGroup ? (
                    <p className="command-palette-group">{command.group}</p>
                  ) : null}
                  <button
                    aria-selected={index === activeIndex}
                    className={`command-palette-item${
                      index === activeIndex ? ' command-palette-item-active' : ''
                    }`}
                    onClick={() => runCommand(command)}
                    onMouseEnter={() => setActiveIndex(index)}
                    role="option"
                    type="button"
                  >
                    <span className="command-palette-item-icon">
                      {command.icon === 'create' ? (
                        <Plus aria-hidden="true" size={14} />
                      ) : (
                        <ArrowRight aria-hidden="true" size={14} />
                      )}
                    </span>
                    <span className="command-palette-item-label">{command.label}</span>
                    <span className="command-palette-item-hint">{command.hint}</span>
                    {index === activeIndex ? (
                      <CornerDownLeft aria-hidden="true" size={13} />
                    ) : null}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
