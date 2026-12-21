import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { WorkspaceSwitchers } from './WorkspaceSwitchers';

interface TopbarProps {
  menuOpen: boolean;
  menuLabel: string;
  onToggleMenu: () => void;
}

export function Topbar({ menuOpen, menuLabel, onToggleMenu }: TopbarProps) {
  return (
    <header className="topbar">
      <button type="button" className="icon-btn" aria-label={menuLabel} aria-expanded={menuOpen} onClick={onToggleMenu}>
        <Icon name="menu" size={24} strokeWidth={2} />
      </button>
      <Link to="/" className="brand" aria-label="NEXUS Warehouse, ir al panel">
        <span className="brand-mark">
          <Icon name="logo" size={24} color="#0B1628" strokeWidth={2} />
        </span>
        <span className="brand-name">
          <strong>NEXUS</strong> <span>Warehouse</span>
        </span>
      </Link>
      <div className="top-switchers only-desktop">
        <WorkspaceSwitchers />
      </div>
      <button type="button" className="icon-btn" aria-label="Notificaciones, 2 nuevas">
        <Icon name="bell" size={24} />
        <span className="notif-dot" />
      </button>
      <div className="top-divider" />
      <div className="avatar" role="img" aria-label="Usuario: Operaciones">
        OP
      </div>
    </header>
  );
}
