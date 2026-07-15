import { ArrowUpRight, CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { DashboardPayload } from '../../services/dashboard';
import { Badge } from '../ui/Badge';

const modulePaths: Record<string, string> = {
  Cliente: '/clients',
  Factura: '/invoices',
  Idea: '/ideas',
  Oportunidad: '/opportunities',
  Proyecto: '/projects',
  Tarea: '/tasks'
};

function currentWeekKey() {
  const now = new Date();
  const first = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now.getTime() - first.getTime()) / 86400000 + first.getDay() + 1) / 7);
  return `${now.getFullYear()}-${week}`;
}

export function OperatingFocus({ dashboard, ready }: { dashboard: DashboardPayload; ready: boolean }) {
  const navigate = useNavigate();
  const storageKey = `startup-os-weekly-review-${currentWeekKey()}`;
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as string[];
    } catch {
      return [];
    }
  });

  const focusItems = useMemo(
    () => [
      ...dashboard.priorities.slice(0, 3).map((item) => ({
        id: `${item.module}-${item.id}`,
        module: item.module,
        title: item.title
      })),
      ...dashboard.nextActions.slice(0, 3).map((item) => ({
        id: `${item.module}-${item.id}`,
        module: item.module,
        title: item.title
      }))
    ].slice(0, 5),
    [dashboard.nextActions, dashboard.priorities]
  );
  const reviewItems = [
    { id: 'critical', label: `Resolver ${dashboard.metrics.criticalTasks} tareas críticas` },
    { id: 'next', label: `Asignar próxima acción a ${dashboard.missingNextActions.count} registros` },
    { id: 'projects', label: `Revisar ${dashboard.metrics.redProjects} proyectos en rojo` },
    { id: 'invoices', label: `Gestionar ${dashboard.metrics.overdueInvoices} facturas vencidas` },
    { id: 'pipeline', label: `Revisar ${dashboard.metrics.openOpportunities} oportunidades abiertas` }
  ];

  function toggle(id: string) {
    const next = completed.includes(id)
      ? completed.filter((item) => item !== id)
      : [...completed, id];
    setCompleted(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  }

  function openItem(module: string, id: string) {
    const path = modulePaths[module];
    if (path) navigate(`${path}/${id}`);
  }

  return (
    <section className="operating-focus" aria-label="Centro de acción">
      <article className="focus-panel focus-panel-primary">
        <div className="focus-panel-header">
          <div>
            <h2>Plan del día</h2>
            <p>Lo más importante antes de abrir otros módulos.</p>
          </div>
          <Badge tone={focusItems.length > 0 ? 'info' : 'success'}>{focusItems.length}</Badge>
        </div>
        {!ready ? (
          <p className="focus-empty">Conecta Google para calcular el plan con datos reales.</p>
        ) : focusItems.length === 0 ? (
          <p className="focus-empty">No hay urgencias. Define una acción importante para hoy.</p>
        ) : (
          <div className="focus-list">
            {focusItems.map((item, index) => (
              <button key={`${item.id}-${index}`} onClick={() => openItem(item.module, item.id.split('-').slice(1).join('-'))} type="button">
                <span>{index + 1}</span>
                <strong>{item.title}</strong>
                <small>{item.module}</small>
                <ArrowUpRight aria-hidden="true" size={14} />
              </button>
            ))}
          </div>
        )}
      </article>

      <article className="focus-panel">
        <div className="focus-panel-header">
          <div>
            <h2>Revisión semanal</h2>
            <p>Cierra la semana sin objetos abandonados.</p>
          </div>
          <ClipboardCheck aria-hidden="true" size={18} />
        </div>
        <div className="weekly-review-list">
          {reviewItems.map((item) => (
            <label key={item.id}>
              <input checked={completed.includes(item.id)} disabled={!ready} onChange={() => toggle(item.id)} type="checkbox" />
              <span>{item.label}</span>
              {completed.includes(item.id) ? <CheckCircle2 aria-hidden="true" size={15} /> : null}
            </label>
          ))}
        </div>
        {completed.length > 0 ? (
          <button className="link-button" onClick={() => { setCompleted([]); localStorage.removeItem(storageKey); }} type="button">
            <RotateCcw aria-hidden="true" size={13} />
            Reiniciar revisión
          </button>
        ) : null}
      </article>
    </section>
  );
}
