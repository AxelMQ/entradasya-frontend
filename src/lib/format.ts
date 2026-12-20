// Formato compartido de precios y fechas (DESIGN.md: «BOB 26.000»).

const CURRENCY = 'BOB';
const LOCALE = 'es-ES';

/** Agrupa miles con punto siempre (es-ES no agrupa números de 4 cifras). */
const groupThousands = (int: string) => int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** «BOB 26.000» o «BOB 26.000,50» si hay decimales. */
export const formatMoney = (value: number | string | null | undefined, withCurrency = true): string => {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return withCurrency ? `${CURRENCY} —` : '—';
  const negative = n < 0;
  const [int, dec] = Math.abs(n).toFixed(2).split('.');
  const body = groupThousands(int) + (dec === '00' ? '' : `,${dec}`);
  const amount = `${negative ? '−' : ''}${body}`;
  return withCurrency ? `${CURRENCY} ${amount}` : amount;
};

/** Número entero con separador de miles: 15400 → «15.400». */
export const formatCount = (value: number | null | undefined): string =>
  groupThousands(String(Math.round(Number(value ?? 0))));

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Partes para la etiqueta de fecha de las tarjetas: { day: '31', month: 'DIC' }. */
export const dateBadge = (iso: string) => {
  const d = new Date(iso);
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString(LOCALE, { month: 'short' }).replace('.', '').toUpperCase(),
  };
};

/** «Jue 31 dic · 21:00» */
export const formatShortDateTime = (iso: string): string => {
  const d = new Date(iso);
  const weekday = capitalize(d.toLocaleDateString(LOCALE, { weekday: 'short' }).replace('.', ''));
  const date = d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' }).replace('.', '');
  const time = d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
  return `${weekday} ${date} · ${time}`;
};

/** «jueves, 31 de diciembre de 2026» */
export const formatLongDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** «21:00» */
export const formatTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });

/** «31 dic 2026» */
export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '');
