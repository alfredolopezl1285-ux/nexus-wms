import type { IconName } from '../components/Icon';

export interface NavItem {
  label: string;
  to: string;
  icon: IconName;
  iconColor: string;
  badge?: { text: string; color?: string; background?: string };
  /** Shown in the mobile drawer. */
  mobile?: boolean;
}

export const OPERATIONS_NAV: NavItem[] = [
  { label: 'Panel', to: '/', icon: 'grid', iconColor: '#22D3EE', mobile: true },
  { label: 'Almacén', to: '/almacen', icon: 'warehouse', iconColor: '#F87171', badge: { text: '6 zonas' }, mobile: true },
  { label: 'Inventario', to: '/inventario', icon: 'cubes', iconColor: '#A3E635', badge: { text: '8', color: '#FCD34D', background: '#3B2F14' }, mobile: true },
  { label: 'Pedidos', to: '/pedidos', icon: 'file', iconColor: '#60A5FA', badge: { text: '4', color: '#7DD3FC', background: '#0C3A5B' }, mobile: true },
  { label: 'Embalaje', to: '/embalaje', icon: 'package', iconColor: '#E879F9', badge: { text: '2', color: '#F0ABFC', background: '#3B1747' }, mobile: true },
  { label: 'Compras', to: '/compras', icon: 'cart', iconColor: '#FBBF24', mobile: true },
  { label: 'Recepción', to: '/recepcion', icon: 'truck', iconColor: '#4ADE80', mobile: true },
  { label: 'Devoluciones', to: '/devoluciones', icon: 'returns', iconColor: '#FB923C' },
  { label: 'Conteo', to: '/conteo', icon: 'clipboard', iconColor: '#2DD4BF', badge: { text: '9', color: '#99F6E4', background: '#0F3B3A' }, mobile: true },
  { label: 'Traslados', to: '/traslados', icon: 'transfer', iconColor: '#A78BFA' },
];

export const ADMIN_NAV: NavItem[] = [
  { label: 'Productos', to: '/productos', icon: 'tag', iconColor: '#94A3B8' },
  { label: 'Usuarios', to: '/usuarios', icon: 'users', iconColor: '#94A3B8' },
  { label: 'Configuración', to: '/configuracion', icon: 'settings', iconColor: '#94A3B8' },
  { label: 'Facturación a comerciantes', to: '/facturacion', icon: 'card', iconColor: '#94A3B8' },
];

export const ALL_NAV = [...OPERATIONS_NAV, ...ADMIN_NAV];
