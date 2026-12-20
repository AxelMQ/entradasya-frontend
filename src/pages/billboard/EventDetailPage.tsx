import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import eventsApi from '../../api/events.api';
import { useAuth } from '../../context/AuthContext';
import { Event, Sector } from '../../types';
import { AlertCircle, ArrowRight, Calendar, ChevronLeft, Clock, MapPin, Minus, Plus, ShieldCheck } from 'lucide-react';
import { formatCount, formatLongDate, formatMoney, formatTime } from '../../lib/format';
import { getAvailability, getSectorAvailability } from '../../lib/events';
import { AvailabilityChip, EventImage } from '../../components/events/EventBits';

const MAX_PER_ORDER = 6;

const SectorOption: React.FC<{
  sector: Sector;
  selected: boolean;
  onSelect: () => void;
}> = ({ sector, selected, onSelect }) => {
  const availability = getSectorAvailability(sector);
  const soldOut = availability === 'sold-out';

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={soldOut}
      disabled={soldOut}
      onClick={onSelect}
      className={`flex w-full items-center justify-between gap-4 rounded-[14px] border p-4 text-left transition-[border-color,background-color,box-shadow] duration-150 ${
        soldOut
          ? 'cursor-not-allowed border-line bg-canvas'
          : selected
          ? 'border-brand bg-brand-soft/50 ring-1 ring-brand'
          : 'border-line bg-surface hover:border-foreground/40'
      }`}
    >
      <span className="flex min-w-0 items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
            selected ? 'border-brand' : 'border-line'
          } ${soldOut ? 'opacity-50' : ''}`}
        >
          {selected && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
        </span>
        <span className="min-w-0">
          <span className={`block font-bold ${soldOut ? 'text-muted-foreground' : 'text-foreground'}`}>{sector.name}</span>
          <span className="mt-1 block">
            {availability === 'available' ? (
              <span className="tabular text-[13px] text-muted-foreground">
                {formatCount(sector.available_spots)} disponibles
              </span>
            ) : (
              <AvailabilityChip
                availability={availability}
                className="h-6 px-2.5 text-xs"
                label={availability === 'low' ? `Quedan ${formatCount(sector.available_spots)}` : undefined}
              />
            )}
          </span>
        </span>
      </span>
      <span className={`tabular shrink-0 text-base font-bold ${soldOut ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
        {formatMoney(sector.price)}
      </span>
    </button>
  );
};

const DetailSkeleton: React.FC = () => (
  <div className="page-container pb-20" aria-busy="true" aria-label="Cargando evento">
    <div className="mt-6 h-5 w-40 animate-pulse rounded bg-surface-sunken" />
    <div className="mt-4 h-[420px] animate-pulse rounded-[22px] bg-surface-sunken md:rounded-hero" />
    <div className="mt-8 grid gap-8 lg:grid-cols-12">
      <div className="card h-56 animate-pulse lg:col-span-7" />
      <div className="card h-80 animate-pulse lg:col-span-5" />
    </div>
  </div>
);

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchEvent = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await eventsApi.getEventById(id);
        setEvent(data);
        // Selecciona por defecto el primer sector con cupos
        if (data.sectors && data.sectors.length > 0) {
          const available = data.sectors.find((s) => s.available_spots > 0) || data.sectors[0];
          setSelectedSector(available);
        }
      } catch (err: any) {
        console.error('Error fetching event details:', err);
        setError('No se pudo encontrar el evento solicitado.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleSectorSelect = (sector: Sector) => {
    if (sector.available_spots <= 0) return;
    setSelectedSector(sector);
    setQuantity(1);
  };

  const handleQuantityChange = (delta: number) => {
    if (!selectedSector) return;
    const maxAllowed = Math.min(MAX_PER_ORDER, selectedSector.available_spots);
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= maxAllowed) {
      setQuantity(newQty);
    }
  };

  const handleProceedToCheckout = () => {
    if (!event || !selectedSector) return;
    const target = `/checkout/${event.id}?sectorId=${selectedSector.id}&qty=${quantity}`;
    if (!isAuthenticated) {
      navigate('/login', { state: { from: target } });
      return;
    }
    navigate(target);
  };

  if (isLoading) return <DetailSkeleton />;

  if (error || !event) {
    return (
      <div className="page-container py-16">
        <div className="card mx-auto max-w-md p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-danger-soft text-danger">
            <AlertCircle className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em]">Evento no disponible</h1>
          <p className="mt-2 text-muted-foreground">{error || 'El evento no existe o ha sido despublicado.'}</p>
          <Link to="/" className="btn-primary mt-6">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Volver a la cartelera
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = selectedSector ? Number(selectedSector.price) * quantity : 0;
  const isSelectedSoldOut = !selectedSector || selectedSector.available_spots <= 0;
  const eventAvailability = getAvailability(event);
  const maxQty = selectedSector ? Math.min(MAX_PER_ORDER, selectedSector.available_spots) : 1;

  return (
    <div className="page-container pb-16 md:pb-20">
      <Link
        to="/"
        className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground md:mt-6"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Volver a la cartelera
      </Link>

      {/* Portada */}
      <header className="relative mt-4 h-[380px] overflow-hidden rounded-[22px] bg-ink shadow-lifted md:h-[440px] md:rounded-hero">
        <EventImage src={event.image_url} width={1800} loading="eager" soldOut={eventAvailability === 'sold-out'} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/0 md:bg-gradient-to-r md:from-ink/[0.86] md:via-ink/50 md:to-ink/0" />
        <div className="absolute inset-x-5 bottom-6 max-w-[720px] text-white md:inset-x-auto md:bottom-12 md:left-12">
          {eventAvailability !== 'available' && (
            <AvailabilityChip
              availability={eventAvailability}
              label={eventAvailability === 'low' ? 'Quedan pocos cupos' : undefined}
              className="mb-4"
            />
          )}
          <h1 className="font-display text-[36px] font-extrabold leading-[0.98] tracking-[-0.02em] md:text-[60px]">
            {event.title}
          </h1>
          <p className="mt-4 flex flex-col gap-1 text-[15px] font-medium text-white/90 md:flex-row md:gap-5 md:text-[17px]">
            <span className="first-letter:uppercase">
              {formatLongDate(event.event_date)} · {formatTime(event.event_date)}
            </span>
            <span>{event.venue}</span>
          </p>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
        {/* Selector de sector (primero en móvil) */}
        <aside className="lg:order-2 lg:col-span-5" aria-labelledby="sector-title">
          <div className="card p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 id="sector-title" className="font-display text-[24px] font-extrabold tracking-[-0.02em]">
              Elige tu sector
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">Precios por entrada y cupos actualizados</p>

            <div role="radiogroup" aria-labelledby="sector-title" className="mt-5 space-y-2.5">
              {event.sectors && event.sectors.length > 0 ? (
                event.sectors.map((sector) => (
                  <SectorOption
                    key={sector.id}
                    sector={sector}
                    selected={selectedSector?.id === sector.id}
                    onSelect={() => handleSectorSelect(sector)}
                  />
                ))
              ) : (
                <p className="rounded-[14px] bg-canvas p-4 text-sm text-muted-foreground">
                  Este evento todavía no tiene sectores configurados.
                </p>
              )}
            </div>

            {selectedSector && !isSelectedSoldOut && (
              <div className="mt-5 space-y-4 border-t border-line pt-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-foreground" id="qty-label">
                      Cantidad
                    </p>
                    <p className="text-[13px] text-muted-foreground">Máximo {MAX_PER_ORDER} entradas por compra</p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1" role="group" aria-labelledby="qty-label">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      aria-label="Quitar una entrada"
                      className="grid h-9 w-9 place-items-center rounded-full text-foreground transition-colors hover:bg-canvas disabled:opacity-30"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="tabular w-8 text-center font-bold text-foreground" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= maxQty}
                      aria-label="Agregar una entrada"
                      className="grid h-9 w-9 place-items-center rounded-full text-foreground transition-colors hover:bg-canvas disabled:opacity-30"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-end justify-between rounded-[14px] bg-canvas px-4 py-3">
                  <span className="text-[13px] text-muted-foreground">
                    {quantity} × {formatMoney(selectedSector.price)}
                    <span className="block font-semibold text-foreground">{selectedSector.name}</span>
                  </span>
                  <span className="tabular font-display text-[26px] font-bold leading-none text-foreground">
                    {formatMoney(subtotal)}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleProceedToCheckout}
              disabled={isSelectedSoldOut}
              className="btn-primary mt-5 w-full"
            >
              {isSelectedSoldOut ? 'Sin entradas disponibles' : 'Continuar al pago'}
              {!isSelectedSoldOut && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
            {!isAuthenticated && !isSelectedSoldOut && (
              <p className="mt-3 text-center text-[13px] text-muted-foreground">Te pediremos iniciar sesión para comprar.</p>
            )}
          </div>
        </aside>

        {/* Información */}
        <div className="space-y-6 lg:order-1 lg:col-span-7">
          <section className="card p-6 sm:p-8" aria-labelledby="about-title">
            <h2 id="about-title" className="font-display text-[24px] font-extrabold tracking-[-0.02em]">
              Sobre el evento
            </h2>
            <p className="mt-3 max-w-[65ch] whitespace-pre-line leading-relaxed text-foreground/85">
              {event.description ||
                'Disfruta de una velada única con la mejor puesta en escena, sonido de alta definición y control de acceso digital sin demoras.'}
            </p>

            <dl className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
              {[
                { icon: Calendar, label: 'Fecha', value: formatLongDate(event.event_date) },
                { icon: Clock, label: 'Hora', value: formatTime(event.event_date) },
                { icon: MapPin, label: 'Lugar', value: event.venue },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[13px] font-semibold text-muted-foreground">{label}</dt>
                    <dd className="font-semibold text-foreground first-letter:uppercase">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex items-start gap-4 rounded-card bg-success-soft p-5 sm:p-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface text-success">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold text-foreground">Garantía digital EntradasYa</h2>
              <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                Compra 100% digital y segura. Tus entradas se emiten al instante en formato PDF oficial con código QR
                único de uso exclusivo para tu acceso en puerta.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
