import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ordersApi from '../../api/orders.api';
import ticketsApi from '../../api/tickets.api';
import { OrderDetail, Ticket } from '../../types';
import { CheckCircle, Download, Mail, Ticket as TicketIcon, Compass, ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Spinner } from '../../components/ui/Feedback';
import { formatDate, formatMoney } from '../../lib/format';
import { orderStatus } from '../../lib/status';

export const OrderSuccessPage: React.FC = () => {
  const { orderId, id } = useParams<{ orderId?: string; id?: string }>();
  const activeOrderId = orderId || id;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeOrderId) return;
    const loadOrderData = async () => {
      setIsLoading(true);
      try {
        const orderData = await ordersApi.getOrderById(activeOrderId);
        setOrder(orderData);

        // Fetch tickets issued for this order
        try {
          const ticketsData = await ticketsApi.getTicketsByOrder(activeOrderId);
          setTickets(ticketsData);
        } catch (tErr) {
          console.warn('Could not fetch tickets by order directly:', tErr);
          if (orderData.tickets) {
            setTickets(orderData.tickets);
          }
        }
      } catch (err) {
        console.error('Error loading order success data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadOrderData();
  }, [activeOrderId]);

  const handleDownloadPdf = async (ticket: Ticket) => {
    try {
      setDownloadingId(ticket.id);
      await ticketsApi.downloadTicketBlob(ticket.id, `boleto_${ticket.ticket_code}.pdf`);
    } catch (err) {
      console.error('Download failed, using direct link fallback:', err);
      window.open(ticketsApi.getTicketDownloadUrl(ticket.id), '_blank');
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="page-container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground">
        <Spinner className="h-10 w-10 text-success" label="Confirmando compra" />
        <p>Confirmando la emisión de tus entradas…</p>
      </div>
    );
  }

  const status = orderStatus(order?.status ?? 'PAGADA');

  return (
    <div className="page-container py-8 md:py-12">
      <div className="mx-auto max-w-[760px] space-y-6">
        {/* Confirmación */}
        <section className="card overflow-hidden text-center">
          <div className="bg-success-soft px-6 pb-8 pt-10">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success text-white shadow-raised motion-safe:animate-[hero-in_500ms_cubic-bezier(0.22,1,0.36,1)]">
              <CheckCircle className="h-9 w-9" aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-display text-[32px] font-extrabold leading-tight tracking-[-0.02em] md:text-[40px]">
              ¡Compra confirmada!
            </h1>
            <p className="mx-auto mt-2 max-w-md text-foreground/80">
              Tus entradas están emitidas y listas para presentarlas en la puerta.
            </p>
          </div>
          <p className="flex items-start justify-center gap-2 px-6 py-4 text-left text-[13px] text-muted-foreground sm:items-center">
            <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              Te enviamos un correo con tus boletos (en desarrollo puedes revisarlo en Mailpit:{' '}
              <span className="font-mono text-foreground">http://localhost:8025</span>).
            </span>
          </p>
        </section>

        {/* Orden y entradas */}
        <section className="card p-5 sm:p-8" aria-labelledby="order-title">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-muted-foreground">Código de orden</p>
              <p id="order-title" className="mt-0.5 break-all font-mono text-[15px] font-semibold text-foreground">
                {activeOrderId}
              </p>
            </div>
            {order && (
              <div className="text-right">
                <p className="text-[13px] font-semibold text-muted-foreground">Total pagado</p>
                <p className="tabular font-display text-[26px] font-bold leading-tight">{formatMoney(order.total_amount)}</p>
              </div>
            )}
          </div>

          {order && (
            <div className="mt-5 flex flex-col gap-3 rounded-[14px] bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-bold text-foreground">{order.event_title}</p>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Sector {order.sector_name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Comprada el {formatDate(order.created_at)}
                  </span>
                </p>
              </div>
              <span className={`chip self-start sm:self-center ${status.className}`}>{status.label}</span>
            </div>
          )}

          <h2 className="mt-7 flex items-center gap-2 font-display text-[22px] font-extrabold tracking-[-0.02em]">
            Tus entradas
            {tickets.length > 0 && (
              <span className="chip h-7 bg-canvas px-2.5 font-sans text-[13px] text-muted-foreground">{tickets.length}</span>
            )}
          </h2>

          {tickets.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {tickets.map((t, idx) => (
                <li
                  key={t.id || idx}
                  className="flex flex-col gap-4 rounded-[14px] border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                      <TicketIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[13px] text-muted-foreground">Entrada {idx + 1}</p>
                      <p className="font-mono font-semibold tracking-wide text-foreground">{t.ticket_code}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(t)}
                    disabled={downloadingId === t.id}
                    className="btn-secondary btn-sm"
                  >
                    {downloadingId === t.id ? <Spinner className="h-4 w-4" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                    Descargar PDF
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-[14px] bg-canvas p-4 text-sm text-muted-foreground">
              Tus entradas se emitieron correctamente. Puedes verlas y descargarlas con su código QR en «Mis entradas».
            </p>
          )}

          <div className="mt-7 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row">
            <Link to="/my-tickets" className="btn-primary">
              <TicketIcon className="h-4 w-4" aria-hidden="true" />
              Ir a mis entradas
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/" className="btn-secondary">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Volver a la cartelera
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
