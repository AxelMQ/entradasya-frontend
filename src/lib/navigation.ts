import type { UserRole } from '../types';

export interface NavItem {
  to: string;
  label: string;
}

/** Página de inicio de cada rol. El portero solo trabaja en el control de puerta. */
export const roleHome = (role?: UserRole | null): string => (role === 'portero' ? '/checkin' : '/');

/** Roles que pueden ver la cartelera pública y el detalle de eventos. */
export const canBrowseEvents = (role?: UserRole | null): boolean => role !== 'portero';

const CARTELERA: NavItem = { to: '/', label: 'Cartelera' };

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  cliente: [CARTELERA, { to: '/my-tickets', label: 'Mis entradas' }, { to: '/my-orders', label: 'Mis compras' }],
  organizador: [
    CARTELERA,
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
