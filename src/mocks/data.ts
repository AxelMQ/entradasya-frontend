/**
 * @mock-only — Datos ficticios para el modo `npm run dev:mock`.
 * Nunca se incluyen en el build de produccion (ver src/mocks/README.md).
 */
import type {
  CheckinHistoryItem,
  Event,
  OrderDetail,
  Ticket,
  User,
  UserRole,
} from '../types';

const daysFromNow = (days: number, hour = 21) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

// Fotos de demostración (Unsplash) acordes a cada tipo de evento; no son reales.
const PHOTOS: Record<string, string> = {
  bunkers: '1459749411175-04bf5292ceea',
  cumbre: '1533174072545-7a4b6ad7a6c3',
  standup: '1527224857830-43a7acc85260',
  mahler: '1465847899084-d164df4dedc6',
  electro: '1514525253161-7a46d19cd819',
  soda: '1501281668745-f7f57925c3b4',
  vinilos: '1461360228754-6e81c478b882',
};
const img = (seed: string) =>
  `https://images.unsplash.com/photo-${PHOTOS[seed]}?w=1600&q=75&auto=format&fit=crop`;

export const MOCK_USERS: Record<UserRole, User> = {
  cliente: {
    id: 'u-cliente-1',
    name: 'Camila Rojas',
    email: 'cliente@demo.cl',
    role: 'cliente',
    is_active: true,
    created_at: daysFromNow(-120),
  },
  organizador: {
    id: 'u-org-1',
    name: 'Productora Andes Live',
    email: 'organizador@demo.cl',
    role: 'organizador',
    is_active: true,
    created_at: daysFromNow(-400),
  },
  portero: {
    id: 'u-portero-1',
    name: 'Diego Muñoz',
    email: 'portero@demo.cl',
    role: 'portero',
    is_active: true,
    created_at: daysFromNow(-60),
  },
};

export const roleFromEmail = (email: string): UserRole => {
  const e = email.toLowerCase();
  if (e.includes('org')) return 'organizador';
  if (e.includes('port')) return 'portero';
  return 'cliente';
};

export const tokenForRole = (role: UserRole) => `mock-token-${role}`;

export const roleFromToken = (authHeader: string | null): UserRole | null => {
  const match = authHeader?.match(/mock-token-(cliente|organizador|portero)/);
  return (match?.[1] as UserRole) ?? null;
};

type SeedEvent = Omit<Event, 'min_price' | 'total_capacity' | 'total_available'>;

const seedEvents: SeedEvent[] = [
  {
    id: 'evt-1',
    title: 'Los Bunkers — Gira Aniversario',
    description:
      'Una noche para recorrer 25 años de canciones. Banda completa, invitados sorpresa y un repertorio que va desde los primeros discos hasta lo más reciente.',
    venue: 'Movistar Arena, Santiago',
    event_date: daysFromNow(12),
    image_url: img('bunkers'),
    status: 'PUBLISHED',
    organizer_id: 'u-org-1',
    sectors: [
      { id: 's-1a', name: 'Cancha General', capacity: 8000, available_spots: 1240, price: 32000 },
      { id: 's-1b', name: 'Platea Baja', capacity: 3000, available_spots: 85, price: 54000 },
      { id: 's-1c', name: 'Platea Alta', capacity: 4000, available_spots: 2100, price: 26000 },
      { id: 's-1d', name: 'VIP Front Stage', capacity: 400, available_spots: 0, price: 120000 },
    ],
  },
  {
    id: 'evt-2',
    title: 'Festival Cumbre Sur 2027',
    description:
      'Tres escenarios, más de 30 artistas nacionales e internacionales y zona gastronómica. Evento al aire libre, se recomienda llegar temprano.',
    venue: 'Parque O’Higgins, Santiago',
    event_date: daysFromNow(45, 14),
    image_url: img('cumbre'),
    status: 'PUBLISHED',
    organizer_id: 'u-org-1',
    sectors: [
      { id: 's-2a', name: 'Abono 2 días', capacity: 20000, available_spots: 15400, price: 89000 },
      { id: 's-2b', name: 'Día Sábado', capacity: 10000, available_spots: 3200, price: 52000 },
      { id: 's-2c', name: 'Día Domingo', capacity: 10000, available_spots: 7800, price: 52000 },
    ],
  },
  {
    id: 'evt-3',
    title: 'Stand-up: Noche de Improvisación',
    description: 'Cinco comediantes, cero guion. Show para mayores de 18 años.',
    venue: 'Teatro Caupolicán, Santiago',
    event_date: daysFromNow(5, 22),
    image_url: img('standup'),
    status: 'PUBLISHED',
    organizer_id: 'u-org-2',
    sectors: [
      { id: 's-3a', name: 'Platea', capacity: 1200, available_spots: 12, price: 18000 },
      { id: 's-3b', name: 'Galería', capacity: 800, available_spots: 410, price: 12000 },
    ],
  },
  {
    id: 'evt-4',
    title: 'Orquesta Sinfónica — Mahler 5',
    description:
      'La Quinta Sinfonía de Mahler interpretada por la Orquesta Sinfónica Nacional bajo la dirección de su director titular.',
    venue: 'Teatro Municipal, Santiago',
    event_date: daysFromNow(21, 19),
    image_url: img('mahler'),
    status: 'PUBLISHED',
    organizer_id: 'u-org-2',
    sectors: [
      { id: 's-4a', name: 'Platea', capacity: 600, available_spots: 230, price: 35000 },
      { id: 's-4b', name: 'Palco', capacity: 120, available_spots: 40, price: 60000 },
      { id: 's-4c', name: 'Galería', capacity: 300, available_spots: 300, price: 9000 },
    ],
  },
  {
    // Titulo largo a proposito: sirve para verificar truncado y layouts.
    id: 'evt-5',
    title: 'Encuentro Internacional de Música Electrónica y Artes Visuales Inmersivas — Edición Especial de Verano',
    description: 'Line-up por confirmar.',
    venue: 'Espacio Riesco, Huechuraba',
    event_date: daysFromNow(70, 23),
    image_url: img('electro'),
    status: 'PUBLISHED',
    organizer_id: 'u-org-1',
    sectors: [{ id: 's-5a', name: 'General', capacity: 6000, available_spots: 6000, price: 45000 }],
  },
  {
    id: 'evt-6',
    title: 'Tributo a Soda Stereo',
    description: 'Borrador: falta confirmar fecha y sectores definitivos.',
    venue: 'Teatro Coliseo, Santiago',
    event_date: daysFromNow(90),
    image_url: img('soda'),
    status: 'DRAFT',
    organizer_id: 'u-org-1',
    sectors: [{ id: 's-6a', name: 'General', capacity: 1500, available_spots: 1500, price: 22000 }],
  },
  {
    id: 'evt-7',
    title: 'Feria de Vinilos (Cancelado)',
    description: 'Evento cancelado por el organizador.',
    venue: 'Centro Cultural GAM, Santiago',
    event_date: daysFromNow(8, 11),
    image_url: img('vinilos'),
    status: 'CANCELLED',
    organizer_id: 'u-org-1',
    sectors: [{ id: 's-7a', name: 'Entrada', capacity: 500, available_spots: 500, price: 3000 }],
  },
];

export const withComputed = (e: SeedEvent | Event): Event => ({
  ...e,
  min_price: e.sectors.length ? Math.min(...e.sectors.map((s) => s.price)) : 0,
  total_capacity: e.sectors.reduce((a, s) => a + s.capacity, 0),
  total_available: e.sectors.reduce((a, s) => a + s.available_spots, 0),
  created_at: e.created_at ?? daysFromNow(-30),
});

const makeTickets = (order: Omit<OrderDetail, 'tickets'>, venue: string, eventDate: string): Ticket[] =>
  Array.from({ length: order.quantity }, (_, i) => {
    const code = `EY-${order.order_id.replace('ord-', '')}-${String(i + 1).padStart(3, '0')}`;
    const id = `tkt-${order.order_id}-${i + 1}`;
    return {
      id,
      order_id: order.order_id,
      event_id: order.event_id,
      event_title: order.event_title,
      event_date: eventDate,
      venue,
      sector_name: order.sector_name,
      customer_id: order.customer_id,
      customer_name: order.customer_name,
      customer_email: order.customer_email,
      ticket_code: code,
      pdf_filename: `boleto_${code}.pdf`,
      status: 'VÁLIDO',
      download_url: `/api/v1/tickets/${id}/download`,
      created_at: order.created_at,
    };
  });

/** Estado mutable en memoria: crear eventos/ordenes funciona durante la sesion. */
export const db = {
  events: seedEvents.map(withComputed),
  orders: [] as OrderDetail[],
  tickets: [] as Ticket[],
  checkins: [] as CheckinHistoryItem[],
  nextId: 100,
};

export const createOrderRecord = (
  base: Omit<OrderDetail, 'tickets' | 'order_id' | 'created_at'> & { created_at?: string },
): OrderDetail => {
  const order_id = `ord-${db.nextId++}`;
  const event = db.events.find((e) => e.id === base.event_id);
  const record = { ...base, order_id, created_at: base.created_at ?? new Date().toISOString() };
  const isPaid = record.status === 'PAGADA';
  const tickets = isPaid ? makeTickets(record, event?.venue ?? '', event?.event_date ?? '') : [];
  const full: OrderDetail = { ...record, tickets };
  db.orders.unshift(full);
  db.tickets.push(...tickets);
  return full;
};

// Historial inicial del cliente demo
const cliente = MOCK_USERS.cliente;
createOrderRecord({
  customer_id: cliente.id,
  customer_name: cliente.name,
  customer_email: cliente.email,
  event_id: 'evt-1',
  event_title: 'Los Bunkers — Gira Aniversario',
  sector_id: 's-1b',
  sector_name: 'Platea Baja',
  quantity: 2,
  unit_price: 54000,
  total_amount: 108000,
  status: 'PAGADA',
  payment_transaction_id: 'txn_8F2K1',
  created_at: daysFromNow(-3, 10),
});
createOrderRecord({
  customer_id: cliente.id,
  customer_name: cliente.name,
  customer_email: cliente.email,
  event_id: 'evt-3',
  event_title: 'Stand-up: Noche de Improvisación',
  sector_id: 's-3a',
  sector_name: 'Platea',
  quantity: 1,
  unit_price: 18000,
  total_amount: 18000,
  status: 'RECHAZADA',
  rejection_reason: 'Fondos insuficientes en la tarjeta',
  created_at: daysFromNow(-1, 18),
});
createOrderRecord({
  customer_id: cliente.id,
  customer_name: cliente.name,
  customer_email: cliente.email,
  event_id: 'evt-4',
  event_title: 'Orquesta Sinfónica — Mahler 5',
  sector_id: 's-4b',
  sector_name: 'Palco',
  quantity: 4,
  unit_price: 60000,
  total_amount: 240000,
  status: 'PAGADA',
  payment_transaction_id: 'txn_3QW9Z',
  created_at: daysFromNow(-10, 12),
});

// Historial inicial de check-in para evt-1
db.checkins.push(
  ...['Valentina Soto', 'Matías Pérez', 'Javiera Díaz', 'Tomás Fuentes'].map((name, i) => ({
    id: `chk-seed-${i}`,
    ticket_code: `EY-SEED-${String(i + 1).padStart(3, '0')}`,
    event_id: 'evt-1',
    sector_name: i % 2 ? 'Cancha General' : 'Platea Baja',
    customer_name: name,
    porter_name: MOCK_USERS.portero.name,
    status: (i === 2 ? 'REJECTED' : 'ACCEPTED') as 'ACCEPTED' | 'REJECTED',
    rejection_reason: i === 2 ? 'ALREADY_USED' : undefined,
    checked_in_at: new Date(Date.now() - (i + 1) * 4 * 60_000).toISOString(),
  })),
);
