import React, { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import eventsApi from '../../api/events.api';
import ordersApi from '../../api/orders.api';
import { useAuth } from '../../context/AuthContext';
import { Event, Sector } from '../../types';
import { Lock, CreditCard, Calendar, MapPin, ShieldCheck, AlertCircle, ChevronLeft, Info, CheckCircle2 } from 'lucide-react';
import TextField from '../../components/ui/TextField';
import { Alert, Spinner } from '../../components/ui/Feedback';
import { EventImage } from '../../components/events/EventBits';
import { formatMoney, formatShortDateTime } from '../../lib/format';

export const CheckoutPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const sectorIdParam = searchParams.get('sectorId');
  const qtyParam = searchParams.get('qty');

  const [event, setEvent] = useState<Event | null>(null);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [quantity, setQuantity] = useState<number>(qtyParam ? Math.min(6, Math.max(1, parseInt(qtyParam, 10))) : 1);
  const [isLoadingEvent, setIsLoadingEvent] = useState<boolean>(true);

  // Credit Card Form State
  const [cardNumber, setCardNumber] = useState<string>('4532 8901 2345 6789');
  const [cardHolder, setCardHolder] = useState<string>(user?.name ? user.name.toUpperCase() : 'JUAN PEREZ');
  const [expiryDate, setExpiryDate] = useState<string>('12/28');
  const [cvv, setCvv] = useState<string>('892');

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // Lleva el error a la vista: el botón de pago queda lejos del aviso.
  useEffect(() => {
    if (errorMessage && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      errorRef.current.focus({ preventScroll: true });
    }
  }, [errorMessage]);

  useEffect(() => {
    if (!eventId) return;
    const fetchEventData = async () => {
      setIsLoadingEvent(true);
      try {
        const data = await eventsApi.getEventById(eventId);
        setEvent(data);
        if (data.sectors && data.sectors.length > 0) {
          const match = sectorIdParam ? data.sectors.find((s) => s.id === sectorIdParam) : null;
          setSelectedSector(match || data.sectors[0]);
        }
      } catch (err: any) {
        console.error('Error fetching checkout event:', err);
        setErrorMessage('No se pudo cargar el evento para procesar el pago.');
      } finally {
        setIsLoadingEvent(false);
      }
    };
    fetchEventData();
  }, [eventId, sectorIdParam]);

  // Card number input formatter (XXXX XXXX XXXX XXXX)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  // Expiry date formatter (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2, 4)}`;
    }
    setExpiryDate(raw);
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    setCvv(raw);
  };

  const handleQuickFillReject = () => {
    setCardNumber('4532 0000 0000 0000');
  };

  const handleQuickFillSuccess = () => {
    setCardNumber('4532 8901 2345 6789');
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event || !selectedSector) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    const cleanCardNumber = cardNumber.replace(/\s+/g, '');
    if (cleanCardNumber.length < 13) {
      setErrorMessage('Por favor ingresa un número de tarjeta válido.');
      setIsSubmitting(false);
      return;
    }

    try {
      setStatusMessage('Validando cupos disponibles...');
      await new Promise((resolve) => setTimeout(resolve, 350));

      setStatusMessage('Procesando cobro en pasarela segura...');
      const orderPayload = {
        event_id: event.id,
        sector_id: selectedSector.id,
        quantity,
        payment: {
          card_number: cleanCardNumber,
          card_holder: cardHolder.trim() || 'CLIENTE ENTRADASYA',
          expiry_date: expiryDate.trim() || '12/28',
          cvv: cvv.trim() || '123',
        },
      };

      const result = await ordersApi.createOrder(orderPayload);

      setStatusMessage('¡Pago aprobado! Generando entradas oficiales en PDF...');
      await new Promise((resolve) => setTimeout(resolve, 400));

      // Redirect to confirmation
      navigate(`/orders/confirmation/${result.order_id}`);
    } catch (err: any) {
      console.error('Payment checkout failed:', err);
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.rejection_reason ||
        'El pago no pudo completarse. Si usó la tarjeta 0000, recuerde que simula un rechazo por fondos insuficientes.';
      setErrorMessage(serverMsg);
    } finally {
      setIsSubmitting(false);
      setStatusMessage('');
    }
  };

  if (isLoadingEvent) {
    return (
      <div className="page-container py-8" aria-busy="true" aria-label="Cargando checkout">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-surface-sunken" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="card h-[480px] animate-pulse lg:col-span-7" />
          <div className="card h-80 animate-pulse lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!event || !selectedSector) {
    return (
      <div className="page-container py-16">
        <div className="card mx-auto max-w-md p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em]">No pudimos armar tu orden</h1>
          <p className="mt-2 text-muted-foreground">
            {errorMessage || 'No se encontraron los datos del evento o del sector seleccionado.'}
          </p>
          <Link to="/" className="btn-primary mt-6">
            Volver a la cartelera
          </Link>
        </div>
      </div>
    );
  }

  const totalAmount = Number(selectedSector.price) * quantity;

  return (
    <div className="page-container pb-16 pt-5 md:pb-20 md:pt-6">
      <Link
        to={`/events/${event.id}`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Volver al evento
      </Link>

      <div className="mt-4">
        <h1 className="font-display text-[32px] font-extrabold tracking-[-0.02em] md:text-[40px]">Completa tu compra</h1>
        <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
          <Lock className="h-4 w-4 text-success" aria-hidden="true" />
          Pago seguro. Recibirás tus entradas apenas se apruebe.
        </p>
      </div>

      {errorMessage && (
        <div ref={errorRef} tabIndex={-1} className="mt-6 rounded-[14px] focus:outline-none">
          <Alert tone="danger" title="No pudimos procesar el pago">
            {errorMessage}
          </Alert>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Resumen (primero en móvil) */}
        <aside className="lg:order-2 lg:col-span-5" aria-labelledby="summary-title">
          <div className="card p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 id="summary-title" className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
              Resumen de la orden
            </h2>

            <div className="mt-5 flex gap-4">
              <span className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-sunken">
                <EventImage src={event.image_url} width={240} />
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 font-bold leading-snug text-foreground">{event.title}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {formatShortDateTime(event.event_date)}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{event.venue}</span>
                </p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-line pt-5 text-[15px]">
              {[
                ['Sector', selectedSector.name],
                ['Precio por entrada', formatMoney(selectedSector.price)],
                ['Cantidad', `${quantity} ${quantity === 1 ? 'entrada' : 'entradas'}`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="tabular text-right font-semibold text-foreground">{value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Cargo por emisión</dt>
                <dd className="font-semibold text-success">Gratis</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-end justify-between border-t border-line pt-5">
              <span className="font-bold text-foreground">Total</span>
              <span className="tabular font-display text-[30px] font-bold leading-none text-foreground">
                {formatMoney(totalAmount)}
              </span>
            </div>

            <ul className="mt-5 space-y-2 rounded-[14px] bg-canvas p-4 text-[13px] text-muted-foreground">
              <li className="flex gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                Reserva atómica garantizada por 10 minutos.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                Generación instantánea de boletos con código QR único.
              </li>
            </ul>
          </div>
        </aside>

        {/* Pago */}
        <div className="space-y-5 lg:order-1 lg:col-span-7">
          <form onSubmit={handleSubmitPayment} className="card p-5 sm:p-8" aria-labelledby="payment-title">
            <div className="flex items-center justify-between gap-4">
              <h2 id="payment-title" className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
                Datos de la tarjeta
              </h2>
              <CreditCard className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
            </div>

            {/* Vista previa de la tarjeta */}
            <div
              aria-hidden="true"
              className="relative mt-6 flex aspect-[1.6] max-w-[380px] flex-col justify-between overflow-hidden rounded-2xl bg-ink p-5 text-white shadow-lifted sm:p-6"
            >
              <span className="absolute -right-10 -top-16 h-32 w-32 rounded-full bg-brand" />
              <span className="relative text-[13px] font-semibold text-white/70">Crédito o débito</span>
              <span className="relative font-mono text-[19px] font-medium tracking-[0.12em] sm:text-[22px]">
                {cardNumber || '•••• •••• •••• ••••'}
              </span>
              <span className="relative flex items-end justify-between gap-4 text-[13px]">
                <span className="min-w-0">
                  <span className="block text-white/60">Titular</span>
                  <span className="block truncate font-semibold uppercase">{cardHolder || 'Nombre del titular'}</span>
                </span>
                <span className="text-right">
                  <span className="block text-white/60">Vence</span>
                  <span className="font-mono font-semibold">{expiryDate || 'MM/AA'}</span>
                </span>
              </span>
            </div>

            <div className="mt-6 space-y-4">
              <TextField
                label="Número de tarjeta"
                inputMode="numeric"
                autoComplete="cc-number"
                required
                value={cardNumber}
                onChange={handleCardNumberChange}
                placeholder="4532 0000 1234 5678"
                className="[&_input]:font-mono"
              />
              <TextField
                label="Nombre en la tarjeta"
                autoComplete="cc-name"
                required
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                placeholder="JUAN PEREZ"
                className="[&_input]:uppercase"
              />
              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Vencimiento"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  required
                  value={expiryDate}
                  onChange={handleExpiryChange}
                  placeholder="MM/AA"
                  className="[&_input]:font-mono"
                />
                <TextField
                  label="CVV"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  required
                  value={cvv}
                  onChange={handleCvvChange}
                  placeholder="123"
                  className="[&_input]:font-mono"
                />
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary mt-6 h-[52px] w-full text-base">
              {isSubmitting ? (
                <>
                  <Spinner />
                  <span aria-live="polite">{statusMessage || 'Procesando pago…'}</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular">Pagar {formatMoney(totalAmount)}</span>
                </>
              )}
            </button>
          </form>

          {/* Ayuda del modo de pruebas */}
          <div className="rounded-card border border-dashed border-line bg-surface p-5">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <Info className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              Modo de pruebas
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Cualquier tarjeta simula un pago aprobado. Una tarjeta terminada en{' '}
              <span className="rounded bg-canvas px-1.5 py-0.5 font-mono text-foreground">0000</span> simula un rechazo por
              fondos insuficientes.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={handleQuickFillSuccess} className="btn-secondary btn-sm">
                Usar tarjeta válida
              </button>
              <button type="button" onClick={handleQuickFillReject} className="btn-secondary btn-sm">
                Usar tarjeta …0000
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
