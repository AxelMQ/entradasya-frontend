import type { Event, Sector } from '../types';

/** Umbral de escasez (DESIGN.md › «Se están agotando»): quedan ≤ 30 % de cupos. */
export const LOW_STOCK_RATIO = 0.3;

export const FALLBACK_EVENT_IMAGE =
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1600&q=75';

export const getMinPrice = (event: Event): number => {
  if (event.min_price !== undefined && event.min_price !== null) return Number(event.min_price);
  if (event.sectors?.length) return Math.min(...event.sectors.map((s) => Number(s.price)));
  return 0;
};

export const getCapacity = (event: Event) => {
  const total =
    event.total_capacity ?? event.sectors?.reduce((sum, s) => sum + Number(s.capacity || 0), 0) ?? 0;
  const available =
    event.total_available ?? event.sectors?.reduce((sum, s) => sum + Number(s.available_spots || 0), 0) ?? 0;
  const ratio = total > 0 ? available / total : 1;
  return { total, available, sold: Math.max(total - available, 0), ratio };
};

export type Availability = 'available' | 'low' | 'sold-out';

export const getAvailability = (event: Event): Availability => {
  const { total, available, ratio } = getCapacity(event);
  if (total > 0 && available <= 0) return 'sold-out';
  if (ratio <= LOW_STOCK_RATIO) return 'low';
  return 'available';
};

export const getSectorAvailability = (sector: Sector): Availability => {
  if (sector.available_spots <= 0) return 'sold-out';
  if (sector.capacity > 0 && sector.available_spots / sector.capacity <= LOW_STOCK_RATIO) return 'low';
  return 'available';
};

export const byDate = (a: Event, b: Event) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime();

/** Copia de la imagen con un ancho distinto cuando viene de Unsplash (miniaturas más livianas). */
export const sizedImage = (url: string | undefined, width: number): string => {
  const src = url || FALLBACK_EVENT_IMAGE;
  if (!src.includes('images.unsplash.com')) return src;
  return src.replace(/([?&])w=\d+/, `$1w=${width}`);
};
