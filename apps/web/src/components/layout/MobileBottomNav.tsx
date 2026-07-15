import { CheckSquare2, LayoutDashboard, Menu, UsersRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const items = [
  { ariaLabel: 'Hoy', icon: LayoutDashboard, label: 'Hoy', to: '/' },
  { ariaLabel: 'Trabajo', icon: CheckSquare2, label: 'Tareas', to: '/tasks' },
  { ariaLabel: 'CRM', icon: UsersRound, label: 'CRM', to: '/clients' }
];

export function MobileBottomNav({ onMore }: { onMore: () => void }) {
  return (
    <nav aria-label="Navegación móvil" className="mobile-bottom-nav">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            aria-label={item.ariaLabel}
            className={({ isActive }) =>
              isActive ? 'mobile-bottom-link mobile-bottom-link-active' : 'mobile-bottom-link'
            }
            end={item.to === '/'}
            key={item.to}
            to={item.to}
          >
            <Icon aria-hidden="true" size={19} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
      <button className="mobile-bottom-link" onClick={onMore} type="button">
        <Menu aria-hidden="true" size={19} />
        <span>Más</span>
      </button>
    </nav>
  );
}
