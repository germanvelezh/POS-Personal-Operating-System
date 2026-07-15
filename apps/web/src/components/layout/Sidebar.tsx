import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Compass,
  FolderKanban,
  Grid2X2,
  LayoutDashboard,
  MoreHorizontal,
  UserRound,
  UsersRound,
  WalletCards
} from 'lucide-react';

import { navItems } from '../../app/navigation';

type SidebarProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
};

const sectionDefinitions = [
  { icon: FolderKanban, label: 'Trabajo', labels: ['Proyectos', 'Tareas'] },
  { icon: UsersRound, label: 'CRM', labels: ['Clientes', 'Contactos', 'Oportunidades', 'Contratos'] },
  { icon: Compass, label: 'Descubrimiento', labels: ['Ideas', 'Necesidades', 'Investigaciones', 'Validaciones'] },
  { icon: WalletCards, label: 'Finanzas', labels: ['Facturas', 'Pagos'] },
  { icon: MoreHorizontal, label: 'Más', labels: ['Resultados', 'Aprendizajes', 'Entrenamientos', 'Documentos', 'Automatizaciones', 'Configuración'] }
];

export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const location = useLocation();
  const [expanded, setExpanded] = useState<string | null>(null);
  const dashboard = navItems.find((item) => item.path === '/');

  useEffect(() => {
    const activeSection = sectionDefinitions.find((section) =>
      section.labels.some((label) => navItems.find((item) => item.label === label)?.path === location.pathname)
    );
    if (activeSection) setExpanded(activeSection.label);
  }, [location.pathname]);

  return (
    <aside
      className={mobileOpen ? 'sidebar sidebar-mobile-open' : 'sidebar'}
      aria-label="Navegación principal"
    >
      <div className="brand-block">
        <div className="brand-mark">
          <Grid2X2 aria-hidden="true" size={18} strokeWidth={2.2} />
        </div>
        <div>
          <p className="brand-title">Startup OS Personal</p>
          <p className="brand-subtitle">Germán</p>
        </div>
      </div>

      <nav className="nav-list">
        {dashboard ? (
          <NavLink
            aria-label="Hoy"
            className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}
            end
            onClick={onNavigate}
            to="/"
          >
            <LayoutDashboard aria-hidden="true" size={17} strokeWidth={1.9} />
            <span>Hoy</span>
          </NavLink>
        ) : null}

        {sectionDefinitions.map((section) => {
          const SectionIcon = section.icon;
          const items = section.labels.flatMap((label) => {
            const item = navItems.find((candidate) => candidate.label === label);
            return item ? [item] : [];
          });
          const open = expanded === section.label;

          return (
            <section className="nav-section" key={section.label}>
              <button
                aria-expanded={open}
                className={open ? 'nav-section-button nav-section-button-open' : 'nav-section-button'}
                onClick={() => setExpanded((current) => current === section.label ? null : section.label)}
                type="button"
              >
                <SectionIcon aria-hidden="true" size={17} strokeWidth={1.9} />
                <span>{section.label}</span>
                <ChevronDown aria-hidden="true" className="nav-section-chevron" size={14} />
              </button>
              {open ? (
                <div className="nav-section-links">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        aria-label={item.ariaLabel ?? item.label}
                        className={({ isActive }) => isActive ? 'nav-link nav-link-active' : 'nav-link'}
                        key={item.path}
                        onClick={onNavigate}
                        to={item.path}
                      >
                        <Icon aria-hidden="true" size={16} strokeWidth={1.9} />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              ) : null}
            </section>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <span className="user-avatar">
          <UserRound aria-hidden="true" size={17} />
        </span>
        <div>
          <p>Germán</p>
          <small>Founder</small>
        </div>
        <ChevronDown aria-hidden="true" className="sidebar-footer-chevron" size={15} />
      </div>
    </aside>
  );
}
