import { NavLink } from 'react-router-dom';
import { ADMIN_NAV, OPERATIONS_NAV, type NavItem } from '../data/navigation';
import { Icon } from './Icon';

interface SidebarProps {
  /** Drawer variant: only the items flagged for mobile, no admin section. */
  compact?: boolean;
  onNavigate?: () => void;
  onReset: () => void;
}

function NavEntry({ item, small, onNavigate }: { item: NavItem; small?: boolean; onNavigate?: () => void }) {
  return (
    <NavLink to={item.to} end={item.to === '/'} className={small ? 'nav-link nav-link--small' : 'nav-link'} onClick={onNavigate}>
      {({ isActive }) => (
        <>
          <Icon name={item.icon} size={small ? 18 : 20} color={isActive ? '#22D3EE' : item.iconColor} />
          <span className="nav-link__label">{item.label}</span>
          {item.badge && (
            <span
              className={item.badge.color ? 'nav-count' : 'nav-count nav-count--plain'}
              style={item.badge.color ? { color: item.badge.color, background: item.badge.background } : undefined}
            >
              {item.badge.text}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ compact, onNavigate, onReset }: SidebarProps) {
  const ops = compact ? OPERATIONS_NAV.filter((i) => i.mobile) : OPERATIONS_NAV;
  return (
    <nav className="sidebar" aria-label="Menú principal">
      <div className="nav-heading">OPERACIONES WMS</div>
      {ops.map((item) => (
        <NavEntry key={item.to} item={item} onNavigate={onNavigate} />
      ))}
      {!compact && (
        <>
          <div className="nav-heading nav-heading--spaced">ADMINISTRACIÓN</div>
          {ADMIN_NAV.map((item) => (
            <NavEntry key={item.to} item={item} small onNavigate={onNavigate} />
          ))}
        </>
      )}
      <div className="sidebar-footer">
        <div className="sync-row">
          <span>Sincronización Cloud</span>
          <span className="sync-status">Activa</span>
        </div>
        <button type="button" className="sidebar-btn" onClick={onReset}>
          <Icon name="reset" size={15} />
          Restablecer datos demo
        </button>
      </div>
    </nav>
  );
}
