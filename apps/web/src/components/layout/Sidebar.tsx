import { Fragment } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronDown, Grid2X2, UserRound } from 'lucide-react';

import { navItems } from '../../app/navigation';

type SidebarProps = {
  mobileOpen: boolean;
  onNavigate: () => void;
};

export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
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
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const showGroupLabel = index === 0 || navItems[index - 1]?.group !== item.group;

          return (
            <Fragment key={item.path}>
              {showGroupLabel ? <p className="nav-group-label">{item.group}</p> : null}
              <NavLink
                aria-label={item.ariaLabel ?? item.label}
                className={({ isActive }) =>
                  isActive ? 'nav-link nav-link-active' : 'nav-link'
                }
                end={item.path === '/'}
                onClick={onNavigate}
                to={item.path}
              >
                <Icon aria-hidden="true" size={17} strokeWidth={1.9} />
                <span>{item.label}</span>
              </NavLink>
            </Fragment>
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
