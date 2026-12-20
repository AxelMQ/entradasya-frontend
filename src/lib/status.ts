// Etiquetas y colores de estado (DESIGN.md › Estados). Acepta los valores del
// backend en español o inglés sin cambiar los contratos de src/types.

export interface StatusStyle {
  label: string;
  className: string;
}

const NEUTRAL = 'bg-sold-out-soft text-sold-out';
const SUCCESS = 'bg-success-soft text-success-deep';
const WARNING = 'bg-warning-soft text-warning-deep';
const DANGER = 'bg-danger-soft text-danger';

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

const ORDER: Record<string, StatusStyle> = {
  PAGADA: { label: 'Pagada', className: SUCCESS },
  PAID: { label: 'Pagada', className: SUCCESS },
  APPROVED: { label: 'Pagada', className: SUCCESS },
  RECHAZADA: { label: 'Rechazada', className: DANGER },
  REJECTED: { label: 'Rechazada', className: DANGER },
  FAILED: { label: 'Rechazada', className: DANGER },
  PENDIENTE: { label: 'Pendiente', className: WARNING },
  PENDING: { label: 'Pendiente', className: WARNING },
  CANCELADA: { label: 'Cancelada', className: NEUTRAL },
  CANCELLED: { label: 'Cancelada', className: NEUTRAL },
};

const TICKET: Record<string, StatusStyle> = {
  'VÁLIDO': { label: 'Válida', className: SUCCESS },
  VALIDO: { label: 'Válida', className: SUCCESS },
  VALID: { label: 'Válida', className: SUCCESS },
  ACTIVE: { label: 'Válida', className: SUCCESS },
  USADO: { label: 'Usada', className: NEUTRAL },
  USED: { label: 'Usada', className: NEUTRAL },
  ANULADO: { label: 'Anulada', className: DANGER },
  CANCELLED: { label: 'Anulada', className: DANGER },
};

const EVENT: Record<string, StatusStyle> = {
  PUBLISHED: { label: 'Publicado', className: SUCCESS },
  DRAFT: { label: 'Borrador', className: WARNING },
  CANCELLED: { label: 'Cancelado', className: NEUTRAL },
};

const lookup = (map: Record<string, StatusStyle>, status?: string | null): StatusStyle => {
  const key = (status ?? '').toUpperCase().trim();
  return map[key] ?? { label: key ? titleCase(key) : 'Sin estado', className: NEUTRAL };
};

export const orderStatus = (status?: string | null) => lookup(ORDER, status);
export const ticketStatus = (status?: string | null) => lookup(TICKET, status);
export const eventStatus = (status?: string | null) => lookup(EVENT, status);

export const isPaidOrder = (status?: string | null) => orderStatus(status).className === SUCCESS;
