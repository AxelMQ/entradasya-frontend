import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ordersApi from '../../api/orders.api';
import ticketsApi from '../../api/tickets.api';
import { useAuth } from '../../context/AuthContext';
import { Ticket as TicketType } from '../../types';
import { Ticket as TicketIcon, Download, Calendar, MapPin, User, Smartphone, Compass, RefreshCw } from 'lucide-react';
import PageHeader, { EmptyState } from '../../components/ui/PageHeader';
import { Alert, Spinner } from '../../components/ui/Feedback';
import { dateBadge, formatShortDateTime } from '../../lib/format';
import { isPaidOrder, ticketStatus } from '../../lib/status';

export const MyTicketsPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const fetchUserTickets = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Fetch user's orders
      const orders = await ordersApi.getMyOrders();
      const paidOrders = orders.filter((o) => isPaidOrder(o.status));

      // 2. Fetch tickets for each paid order
      const allTickets: TicketType[] = [];
      for (const order of paidOrders) {
        try {
          const orderTickets = await ticketsApi.getTicketsByOrder(order.order_id);
          allTickets.push(...orderTickets);
        } catch (tErr) {
          console.warn(`Could not load tickets for order ${order.order_id}:`, tErr);
          if (order.tickets && order.tickets.length > 0) {
            allTickets.push(...order.tickets);
          }
        }
      }

      setTickets(allTickets);
    } catch (err: any) {
      console.error('Error loading my tickets:', err);
      setError('No se pudieron cargar tus entradas. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserTickets();
  }, []);

  const handleDownload = async (ticket: TicketType) => {
    try {
      setDownloadingId(ticket.id);
      await ticketsApi.downloadTicketBlob(ticket.id, `boleto_${ticket.ticket_code}.pdf`);
    } catch (err) {
      console.error('Download error:', err);
      window.open(ticketsApi.getTicketDownloadUrl(ticket.id), '_blank');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="page-container pb-16 md:pb-20">
      <PageHeader
        title="Mis entradas"
        description="Tus boletos con código QR, listos para mostrar en la puerta."
        actions={
          <button type="button" onClick={fetchUserTickets} className="btn-secondary btn-sm" disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </button>
        }
      />

      <div className="mt-6 flex items-start gap-3 rounded-[14px] bg-success-soft p-4 text-sm text-success-deep">
        <Smartphone className="h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-bold">El día del evento</span> muestra el código QR desde tu celular en la puerta de acceso,
          o lleva el boleto PDF impreso.
        </p>
      </div>

      {error && (
        <Alert
          tone="danger"
          className="mt-6"
          action={
            <button type="button" onClick={fetchUserTickets} className="btn-secondary btn-sm">
              Reintentar
            </button>
          }
        >
          {error}
        </Alert>
      )}

      {isLoading && (
        <div className="mt-8 space-y-5" aria-busy="true" aria-label="Cargando entradas">
          {[1, 2].map((i) => (
            <div key={i} className="card h-48 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && !error && tickets.length === 0 && (
        <EmptyState
          icon={TicketIcon}
          title="Todavía no tienes entradas"
          body="Cuando compres entradas para un evento, aparecerán aquí con su código QR."
          action={
            <Link to="/" className="btn-primary">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Ver la cartelera
            </Link>
          }
        />
      )}

      {!isLoading && tickets.length > 0 && (
        <ul className="mt-8 space-y-5">
          {tickets.map((ticket) => {
            const status = ticketStatus(ticket.status || 'VÁLIDO');
            const badge = dateBadge(ticket.event_date);
            return (
              <li key={ticket.id} className="card flex flex-col overflow-hidden md:flex-row">
                {/* Cuerpo del boleto */}
                <div className="flex flex-1 gap-5 p-5 sm:p-7">
                  <div className="hidden h-[88px] w-[72px] shrink-0 flex-col items-center justify-center self-start rounded-2xl bg-brand text-white sm:flex">
                    <span className="font-display text-[34px] font-bold leading-none">{badge.day}</span>
                    <span className="mt-1 text-xs font-bold tracking-[0.08em]">{badge.month}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="chip bg-brand-soft text-brand-deep">{ticket.sector_name}</span>
                      <span className={`chip ${status.className}`}>{status.label}</span>
                    </div>
                    <h2 className="mt-3 font-display text-[22px] font-extrabold leading-tight tracking-[-0.02em] sm:text-[26px]">
                      {ticket.event_title}
                    </h2>
                    <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <dt className="sr-only">Fecha</dt>
                        <dd>{formatShortDateTime(ticket.event_date)}</dd>
                      </div>
                      <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <dt className="sr-only">Lugar</dt>
                        <dd className="truncate">{ticket.venue}</dd>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground sm:col-span-2">
                        <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <dt>Titular:</dt>
                        <dd className="font-semibold text-foreground">{ticket.customer_name || user?.name}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Línea troquelada con muescas */}
                <div aria-hidden="true" className="relative flex items-center md:flex-col">
                  <span className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-canvas md:left-1/2 md:top-0 md:-translate-x-1/2 md:-translate-y-1/2" />
                  <span className="h-0 w-full border-t-2 border-dashed border-line md:h-full md:w-0 md:border-l-2 md:border-t-0" />
                  <span className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-canvas md:bottom-0 md:left-1/2 md:right-auto md:top-auto md:-translate-x-1/2 md:translate-y-1/2" />
                </div>

                {/* Talón con QR */}
                <div className="flex flex-col items-center justify-center gap-3 p-5 sm:p-6 md:w-[230px]">
                  <div className="h-[120px] w-[120px] rounded-xl border border-line bg-white p-2">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(ticket.ticket_code)}`}
                      alt={`Código QR de la entrada ${ticket.ticket_code}`}
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <p className="text-center">
                    <span className="block text-xs text-muted-foreground">Código</span>
                    <span className="font-mono font-semibold tracking-wide text-foreground">{ticket.ticket_code}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDownload(ticket)}
                    disabled={downloadingId === ticket.id}
                    className="btn-secondary btn-sm w-full"
                  >
                    {downloadingId === ticket.id ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                    Descargar PDF
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MyTicketsPage;
