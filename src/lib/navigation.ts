import type { UserRole } from '../types';

export interface NavItem {
  to: string;
  label: string;
}

/**
 * Página de inicio de cada rol. Organizador y portero no compran: trabajan en su
 * panel y en el control de puerta, respectivamente.
 */
const ROLE_HOME: Record<UserRole, { to: string; label: string }> = {
  cliente: { to: '/', label: 'Volver a la cartelera' },
  organizador: { to: '/organizer/events', label: 'Ir a mis eventos' },
  portero: { to: '/checkin', label: 'Ir al control de puerta' },
};

export const roleHome = (role?: UserRole | null): string => (role ? ROLE_HOME[role].to : '/');
export const roleHomeLabel = (role?: UserRole | null): string =>
  role ? ROLE_HOME[role].label : 'Volver a la cartelera';

/** Solo visitantes y clientes ven la cartelera pública y el detalle de compra. */
export const canBrowseEvents = (role?: UserRole | null): boolean => !role || role === 'cliente';

const CARTELERA: NavItem = { to: '/', label: 'Cartelera' };

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  cliente: [CARTELERA, { to: '/my-tickets', label: 'Mis entradas' }, { to: '/my-orders', label: 'Mis compras' }],
  organizador: [
    { to: '/organizer/events', label: 'Mis eventos' },
    { to: '/organizer/events/new', label: 'Crear evento' },
  ],
  portero: [{ to: '/checkin', label: 'Control de puerta' }],
};

/** Enlaces de navegación según el rol (visitante: solo la cartelera). */
export const navItemsFor = (role?: UserRole | null): NavItem[] => (role ? NAV_BY_ROLE[role] : [CARTELERA]);

export const ROLE_LABEL: Record<UserRole, string> = {
  cliente: 'Cliente',
  organizador: 'Organizador',
  portero: 'Portero',
};

export const ROLE_CHIP: Record<UserRole, string> = {
  cliente: 'bg-brand-soft text-brand-deep',
  organizador: 'bg-success-soft text-success-deep',
  portero: 'bg-spotlight-soft text-warning-deep',
};
