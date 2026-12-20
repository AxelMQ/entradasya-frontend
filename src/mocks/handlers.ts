/**
 * @mock-only — Handlers MSW que replican los endpoints de los microservicios.
 * Intercepta las peticiones de axios a nivel de red: los componentes y src/api
 * no saben que estan hablando con un mock.
 */
import { delay, http, HttpResponse } from 'msw';
import type {
  CheckinScanRequest,
  CreateOrderRequest,
  EventCreateRequest,
  EventUpdateRequest,
  LoginRequest,
  RegisterRequest,
  UserRole,
} from '../types';
import {
  MOCK_USERS,
  createOrderRecord,
  db,
  roleFromEmail,
  roleFromToken,
  tokenForRole,
  withComputed,
} from './data';
import { getScenario, latency } from './scenario';

// Coincide con cualquier origen (proxy de Vite, gateway, URL absoluta).
const API = '*/api/v1';

const currentRole = (request: Request): UserRole | null =>
  roleFromToken(request.headers.get('Authorization'));

const unauthorized = () => HttpResponse.json({ message: 'No autenticado' }, { status: 401 });
const notFound = (what: string) => HttpResponse.json({ message: `${what} no encontrado` }, { status: 404 });

/** Aplica latencia + escenario `error`. Devuelve una respuesta si debe cortocircuitar. */
const gate = async () => {
  await delay(latency());
  if (getScenario() === 'error') {
    return HttpResponse.json({ message: 'Error interno simulado (escenario: error)' }, { status: 500 });
  }
  return null;
};

const isEmpty = () => getScenario() === 'empty';

const fakePdf = (code: string) =>
  new Blob(
    [
      `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 60>>stream\nBT /F1 14 Tf 20 70 Td (EntradasYa MOCK ${code}) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`,
    ],
    { type: 'application/pdf' },
  );

export const handlers = [
  // ───────────── Auth (ms-auth) — no le afectan los escenarios ─────────────
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as LoginRequest;
    if (body.password === 'error') {
      return HttpResponse.json({ message: 'Credenciales inválidas' }, { status: 401 });
    }
    const role = roleFromEmail(body.email);
    return HttpResponse.json({ token: tokenForRole(role), user: { ...MOCK_USERS[role], email: body.email } });
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as RegisterRequest;
    if (body.email.includes('existe')) {
      return HttpResponse.json({ message: 'El email ya está registrado' }, { status: 409 });
    }
    return HttpResponse.json({
      token: tokenForRole('cliente'),
      user: { ...MOCK_USERS.cliente, name: body.name, email: body.email },
    });
  }),

  http.get(`${API}/auth/me`, async ({ request }) => {
    const role = currentRole(request);
    if (!role) return unauthorized();
    return HttpResponse.json(MOCK_USERS[role]);
  }),

  // ───────────── Eventos (ms-events) ─────────────
  // Rutas especificas antes que /events/:id
  http.get(`${API}/organizer/events`, async ({ request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    if (currentRole(request) !== 'organizador') return unauthorized();
    if (isEmpty()) return HttpResponse.json([]);
    return HttpResponse.json(db.events.filter((e) => e.organizer_id === MOCK_USERS.organizador.id));
  }),

  http.get(`${API}/events`, async ({ request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    if (isEmpty()) return HttpResponse.json([]);
    const search = new URL(request.url).searchParams.get('search')?.toLowerCase();
    let list = db.events.filter((e) => e.status === 'PUBLISHED');
    if (search) list = list.filter((e) => `${e.title} ${e.venue}`.toLowerCase().includes(search));
    return HttpResponse.json(list);
  }),

  http.get(`${API}/events/:id`, async ({ params }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const event = db.events.find((e) => e.id === params.id);
    return event ? HttpResponse.json(event) : notFound('Evento');
  }),

  http.post(`${API}/events`, async ({ request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const body = (await request.json()) as EventCreateRequest;
    const id = `evt-${db.nextId++}`;
    const event = withComputed({
      ...body,
      id,
      status: 'DRAFT',
      organizer_id: MOCK_USERS.organizador.id,
      sectors: body.sectors.map((s, i) => ({ ...s, id: `${id}-s${i}`, event_id: id, available_spots: s.capacity })),
    });
    db.events.unshift(event);
    return HttpResponse.json(event, { status: 201 });
  }),

  http.put(`${API}/events/:id`, async ({ params, request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const idx = db.events.findIndex((e) => e.id === params.id);
    if (idx < 0) return notFound('Evento');
    const body = (await request.json()) as EventUpdateRequest;
    const prev = db.events[idx];
    const sectors = body.sectors
      ? body.sectors.map((s, i) => ({ ...s, id: `${prev.id}-s${i}`, event_id: prev.id, available_spots: s.capacity }))
      : prev.sectors;
    db.events[idx] = withComputed({ ...prev, ...body, sectors });
    return HttpResponse.json(db.events[idx]);
  }),

  http.patch(`${API}/events/:id/status`, async ({ params, request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const event = db.events.find((e) => e.id === params.id);
    if (!event) return notFound('Evento');
    const { status } = (await request.json()) as { status: 'PUBLISHED' | 'CANCELLED' };
    event.status = status;
    return HttpResponse.json(event);
  }),

  // ───────────── Ordenes (ms-orders) ─────────────
  http.post(`${API}/orders`, async ({ request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const role = currentRole(request);
    if (!role) return unauthorized();
    const body = (await request.json()) as CreateOrderRequest;
    const event = db.events.find((e) => e.id === body.event_id);
    const sector = event?.sectors.find((s) => s.id === body.sector_id);
    if (!event || !sector) return notFound('Sector');
    if (sector.available_spots < body.quantity) {
      return HttpResponse.json({ message: 'No quedan cupos suficientes en este sector' }, { status: 409 });
    }
    const card = body.payment.card_number;
    if (card.startsWith('0000') || card.endsWith('0000')) {
      return HttpResponse.json(
        { message: 'Pago rechazado: fondos insuficientes (tarjeta de prueba 0000)', rejection_reason: 'Fondos insuficientes' },
        { status: 402 },
      );
    }
    sector.available_spots -= body.quantity;
    Object.assign(event, withComputed(event));
    const user = MOCK_USERS[role];
    const order = createOrderRecord({
      customer_id: user.id,
      customer_name: user.name,
      customer_email: user.email,
      event_id: event.id,
      event_title: event.title,
      sector_id: sector.id,
      sector_name: sector.name,
      quantity: body.quantity,
      unit_price: sector.price,
      total_amount: sector.price * body.quantity,
      status: 'PAGADA',
      payment_transaction_id: `txn_${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    });
    return HttpResponse.json(
      {
        order_id: order.order_id,
        status: order.status,
        total_amount: order.total_amount,
        message: 'Orden pagada',
        tickets: order.tickets?.map((t) => ({ id: t.id, ticket_code: t.ticket_code, download_url: t.download_url })),
      },
      { status: 201 },
    );
  }),

  http.get(`${API}/orders/my-orders`, async ({ request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    if (!currentRole(request)) return unauthorized();
    return HttpResponse.json(isEmpty() ? [] : db.orders);
  }),

  http.get(`${API}/orders/by-event/:eventId`, async ({ params }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const event = db.events.find((e) => e.id === params.eventId);
    if (!event) return notFound('Evento');
    const sectors = event.sectors.map((s) => {
      const sold = isEmpty() ? 0 : s.capacity - s.available_spots;
      return { sector_id: s.id, sector_name: s.name, tickets_sold: sold, revenue: sold * s.price };
    });
    const total_tickets_sold = sectors.reduce((a, s) => a + s.tickets_sold, 0);
    return HttpResponse.json({
      event_id: event.id,
      event_title: event.title,
      total_orders: Math.round(total_tickets_sold / 2.3),
      total_tickets_sold,
      total_revenue: sectors.reduce((a, s) => a + s.revenue, 0),
      sectors,
    });
  }),

  http.get(`${API}/orders/:id`, async ({ params }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const order = db.orders.find((o) => o.order_id === params.id);
    return order ? HttpResponse.json(order) : notFound('Orden');
  }),

  // ───────────── Tickets (ms-tickets) ─────────────
  http.get(`${API}/tickets/order/:orderId`, async ({ params }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    return HttpResponse.json(db.tickets.filter((t) => t.order_id === params.orderId));
  }),

  http.get(`${API}/tickets/:id/download`, async ({ params }) => {
    await delay(latency());
    const ticket = db.tickets.find((t) => t.id === params.id);
    if (!ticket) return notFound('Ticket');
    return new HttpResponse(fakePdf(ticket.ticket_code), { headers: { 'Content-Type': 'application/pdf' } });
  }),

  // ───────────── Check-in (ms-checkin) ─────────────
  http.post(`${API}/checkin/scan`, async ({ request }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const { ticket_code, event_id } = (await request.json()) as CheckinScanRequest;
    const code = ticket_code.trim().toUpperCase();
    const ticket = db.tickets.find((t) => t.ticket_code === code);
    const previous = db.checkins.find((c) => c.ticket_code === code && c.status === 'ACCEPTED');
    const now = new Date().toISOString();

    const reject = (reason: string, message: string, extra: object = {}) => {
      db.checkins.unshift({
        id: `chk-${db.nextId++}`,
        ticket_code: code,
        event_id,
        status: 'REJECTED',
        rejection_reason: reason,
        porter_name: MOCK_USERS.portero.name,
        checked_in_at: now,
        customer_name: ticket?.customer_name,
        sector_name: ticket?.sector_name,
      });
      return HttpResponse.json({ result: 'REJECTED', reason, ticket_code: code, message, ...extra }, { status: 409 });
    };

    // Codigos de prueba: cualquier codigo que contenga USED / OTHER fuerza ese rechazo.
    if (!ticket && !code.includes('USED') && !code.includes('OTHER')) {
      return reject('INVALID_CODE', 'El código no corresponde a ninguna entrada emitida.');
    }
    if (previous || code.includes('USED')) {
      return reject('ALREADY_USED', 'Esta entrada ya fue utilizada.', {
        first_used_at: previous?.checked_in_at ?? new Date(Date.now() - 20 * 60_000).toISOString(),
        first_porter: previous?.porter_name ?? 'Otro portero',
        customer_name: ticket?.customer_name ?? 'Asistente de prueba',
      });
    }
    if ((ticket && ticket.event_id !== event_id) || code.includes('OTHER')) {
      return reject('EVENT_MISMATCH', 'La entrada pertenece a otro evento.');
    }

    db.checkins.unshift({
      id: `chk-${db.nextId++}`,
      ticket_code: code,
      ticket_id: ticket!.id,
      event_id,
      sector_name: ticket!.sector_name,
      customer_name: ticket!.customer_name,
      porter_name: MOCK_USERS.portero.name,
      status: 'ACCEPTED',
      checked_in_at: now,
    });
    return HttpResponse.json({
      result: 'ACCEPTED',
      ticket_code: code,
      customer_name: ticket!.customer_name,
      sector_name: ticket!.sector_name,
      checked_in_at: now,
      message: 'Acceso autorizado',
    });
  }),

  http.get(`${API}/checkin/events/:eventId/stats`, async ({ params }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    const accepted = isEmpty() ? [] : db.checkins.filter((c) => c.event_id === params.eventId && c.status === 'ACCEPTED');
    const bySector = new Map<string, number>();
    accepted.forEach((c) => bySector.set(c.sector_name ?? 'General', (bySector.get(c.sector_name ?? 'General') ?? 0) + 1));
    return HttpResponse.json({
      event_id: params.eventId,
      total_checked_in: accepted.length,
      by_sector: [...bySector].map(([sector_name, checked_in]) => ({ sector_name, checked_in })),
      last_checkin_at: accepted[0]?.checked_in_at,
    });
  }),

  http.get(`${API}/checkin/events/:eventId/history`, async ({ params }) => {
    const blocked = await gate();
    if (blocked) return blocked;
    return HttpResponse.json(isEmpty() ? [] : db.checkins.filter((c) => c.event_id === params.eventId));
  }),
];
