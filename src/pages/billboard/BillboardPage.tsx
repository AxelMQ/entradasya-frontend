import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarSearch, Search, X } from 'lucide-react';
import eventsApi from '../../api/events.api';
import { Event } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { formatCount, formatMoney, formatShortDateTime } from '../../lib/format';
import { byDate, getAvailability, getCapacity, getMinPrice } from '../../lib/events';
import { AvailabilityChip, EventImage } from '../../components/events/EventBits';
import EventPosterCard from '../../components/events/EventPosterCard';

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
};

/* ───────────────────────── Destacado ───────────────────────── */

const FeaturedHero: React.FC<{ events: Event[] }> = ({ events }) => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const current = events[active] ?? events[0];

  useEffect(() => {
    if (events.length < 2 || paused || reducedMotion) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % events.length), 7000);
    return () => window.clearInterval(id);
  }, [events.length, paused, reducedMotion]);

  if (!current) return null;
  const availability = getAvailability(current);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Eventos destacados"
      className="relative mt-4 h-[560px] overflow-hidden rounded-[22px] bg-ink shadow-lifted sm:mt-6 md:h-[540px] md:rounded-hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {events.map((event, i) => (
        <EventImage
          key={event.id}
          src={event.image_url}
          width={1800}
          loading={i === 0 ? 'eager' : 'lazy'}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${i === active ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      {/* Velo para legibilidad del texto (desde abajo en móvil, desde la izquierda en escritorio) */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/55 to-ink/0 md:bg-gradient-to-r md:from-ink/[0.86] md:via-ink/55 md:to-ink/0" />

      <div key={current.id} className="absolute inset-x-5 bottom-6 z-10 max-w-[620px] text-white motion-safe:animate-[hero-in_500ms_cubic-bezier(0.22,1,0.36,1)] md:inset-x-auto md:bottom-14 md:left-14">
        <div className="mb-4 flex flex-wrap gap-2">
          <span className="chip bg-brand text-white">Destacado</span>
          <AvailabilityChip availability={availability} label={availability === 'low' ? 'Quedan pocos cupos' : undefined} />
        </div>
        <h1 className="font-display text-[44px] font-extrabold leading-[0.95] tracking-[-0.02em] md:text-[76px]">
          {current.title}
        </h1>
        <p className="mt-4 flex flex-col gap-0.5 text-[15px] font-medium text-white/90 md:flex-row md:gap-5 md:text-[17px]">
          <span>{formatShortDateTime(current.event_date)}</span>
          <span>{current.venue}</span>
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-7">
          <p className="text-[13px] font-semibold text-white/75">
            Desde
            <span className="tabular block font-display text-[26px] font-bold leading-tight text-white">
              {formatMoney(getMinPrice(current))}
            </span>
          </p>
          <Link to={`/events/${current.id}`} className="btn-primary">
            Comprar entradas
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {events.length > 1 && (
        <>
          {/* Miniaturas (escritorio) */}
          <div className="absolute bottom-8 right-8 z-10 hidden items-end gap-3 lg:flex">
            {events.map((event, i) => (
              <button
                key={event.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver destacado: ${event.title}`}
                aria-pressed={i === active}
                className={`w-[132px] overflow-hidden rounded-[14px] bg-surface text-left shadow-raised transition-[transform,opacity] duration-200 ease-out ${
                  i === active ? '-translate-y-1.5 opacity-100 ring-[3px] ring-white' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <span className="block h-[74px] overflow-hidden">
                  <EventImage src={event.image_url} width={300} />
                </span>
                <span className="block truncate px-2.5 py-2 text-xs font-bold text-foreground">{event.title}</span>
              </button>
            ))}
          </div>
          {/* Puntos (móvil y tablet) */}
          <div className="absolute right-5 top-5 z-10 flex gap-1.5 lg:hidden">
            {events.map((event, i) => (
              <button
                key={event.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver destacado ${i + 1} de ${events.length}`}
                aria-pressed={i === active}
                className="grid h-6 w-6 place-items-center"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-200 ${i === active ? 'w-5 bg-white' : 'w-2 bg-white/50'}`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

/* ───────────────────────── Fila deslizable ───────────────────────── */

const EventRail: React.FC<{ events: Event[] }> = ({ events }) => {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges, events.length]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.8, 264), behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="upcoming-title" className="mt-12 md:mt-14">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id="upcoming-title" className="font-display text-[26px] font-extrabold tracking-[-0.02em] md:text-[34px]">
            Próximos eventos
          </h2>
          <p className="mt-1 text-muted-foreground">Conciertos, festivales, teatro y más, ordenados por fecha</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            disabled={edges.start}
            aria-label="Ver eventos anteriores"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface shadow-raised transition-opacity hover:border-foreground disabled:opacity-40"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            disabled={edges.end}
            aria-label="Ver más eventos"
            className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface shadow-raised transition-opacity hover:border-foreground disabled:opacity-40"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div
        ref={scroller}
        onScroll={updateEdges}
        className="-mx-4 flex snap-x snap-mandatory scroll-pl-4 gap-5 overflow-x-auto scroll-smooth px-4 pb-4 pt-1 sm:scroll-pl-6 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {events.map((event) => (
          <EventPosterCard key={event.id} event={event} className="w-[220px] shrink-0 snap-start md:w-[244px]" />
        ))}
      </div>
    </section>
  );
};

/* ───────────────────────── Se están agotando ───────────────────────── */

const SellingFast: React.FC<{ events: Event[] }> = ({ events }) => (
  <section aria-labelledby="selling-title" className="mt-12 md:mt-14">
    <h2 id="selling-title" className="font-display text-[26px] font-extrabold tracking-[-0.02em] md:text-[34px]">
      Se están agotando
    </h2>
    <p className="mt-1 text-muted-foreground">Eventos con menos del 30 % de entradas disponibles</p>
    <ul className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => {
        const { available, sold, total } = getCapacity(event);
        const pct = total > 0 ? Math.round((sold / total) * 100) : 0;
        return (
          <li key={event.id} className="min-w-0">
            <Link to={`/events/${event.id}`} className="card-interactive flex min-w-0 items-center gap-4 p-3.5">
              <span className="h-24 w-24 shrink-0 overflow-hidden rounded-[10px] bg-surface-sunken">
                <EventImage src={event.image_url} width={240} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-foreground">{event.title}</span>
                <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                  {formatShortDateTime(event.event_date)}
                </span>
                <span
                  className="mt-3 block h-2 overflow-hidden rounded-full bg-surface-sunken"
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${pct} % vendido`}
                >
                  <span className="block h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                </span>
                <span className="tabular mt-1.5 block text-xs font-bold text-brand">
                  Quedan {formatCount(available)} entradas
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

/* ───────────────────────── Franja organizadores ───────────────────────── */

const OrganizerBand: React.FC = () => {
  const { user } = useAuth();
  const isOrganizer = user?.role === 'organizador';
  const steps = ['Crea el evento', 'Vende entradas', 'Valida en puerta'];

  return (
    <section className="mt-14 flex flex-col gap-8 overflow-hidden rounded-[22px] bg-brand px-6 py-9 text-white md:mt-16 md:rounded-hero md:px-14 md:py-12 lg:flex-row lg:items-center lg:justify-between">
      <div className="max-w-[620px]">
        <h2 className="font-display text-[32px] font-extrabold leading-none tracking-[-0.02em] md:text-[44px]">
          ¿Organizas eventos? Vende y controla el acceso en un solo lugar.
        </h2>
        <p className="mt-3 text-[17px] text-white/90">
          Crea tu evento, configura sectores y precios, y valida las entradas en la puerta con el mismo sistema.
        </p>
        <Link to={isOrganizer ? '/organizer/events/new' : '/login'} className="btn-dark mt-6">
          {isOrganizer ? 'Crear un evento' : 'Ingresar como organizador'}
        </Link>
      </div>
      <ol className="grid grid-cols-3 gap-3">
        {steps.map((step, i) => (
          <li key={step} className="rounded-2xl bg-white/[0.14] px-4 py-4 font-semibold lg:w-[150px]">
            <span className="block font-display text-[28px] font-bold leading-none">{i + 1}</span>
            <span className="mt-2 block text-sm md:text-[15px]">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};

/* ───────────────────────── Estados ───────────────────────── */

const BillboardSkeleton: React.FC = () => (
  <div aria-busy="true" aria-label="Cargando cartelera">
    <div className="mt-4 h-[560px] animate-pulse rounded-[22px] bg-surface-sunken sm:mt-6 md:h-[540px] md:rounded-hero" />
    <div className="mt-14 h-8 w-64 animate-pulse rounded-lg bg-surface-sunken" />
    <div className="mt-6 flex gap-5 overflow-hidden">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="card w-[220px] shrink-0 overflow-hidden md:w-[244px]">
          <div className="aspect-[4/5] animate-pulse bg-surface-sunken" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-4/5 animate-pulse rounded bg-surface-sunken" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface-sunken" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-surface-sunken" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const EmptyState: React.FC<{ title: string; body: string; action: React.ReactNode }> = ({ title, body, action }) => (
  <div className="card mx-auto mt-10 max-w-md p-8 text-center">
    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
      <CalendarSearch className="h-7 w-7" aria-hidden="true" />
    </span>
    <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em]">{title}</h2>
    <p className="mt-2 text-muted-foreground">{body}</p>
    <div className="mt-6 flex justify-center">{action}</div>
  </div>
);

/* ───────────────────────── Página ───────────────────────── */

export const BillboardPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get('q') ?? '';

  const setSearchTerm = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const loadEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await eventsApi.getEvents();
      setEvents(data);
    } catch (err: any) {
      console.error('Error loading billboard events:', err);
      setError('No se pudo cargar la cartelera de eventos. Por favor, intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const upcoming = useMemo(() => [...events].sort(byDate), [events]);

  const filteredEvents = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return upcoming;
    return upcoming.filter(
      (event) =>
        event.title.toLowerCase().includes(term) ||
        event.venue.toLowerCase().includes(term) ||
        (event.description && event.description.toLowerCase().includes(term))
    );
  }, [upcoming, searchTerm]);

  const featured = useMemo(
    () => upcoming.filter((e) => getAvailability(e) !== 'sold-out').slice(0, 3),
    [upcoming]
  );

  const sellingFast = useMemo(
    () =>
      upcoming
        .filter((e) => getAvailability(e) === 'low')
        .sort((a, b) => getCapacity(a).ratio - getCapacity(b).ratio)
        .slice(0, 3),
    [upcoming]
  );

  const isSearching = searchTerm.trim().length > 0;

  return (
    <div className="page-container pb-16 md:pb-20">
      {/* Buscador de la cartelera */}
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="mt-5 flex items-center gap-3 lg:hidden"
      >
        <label htmlFor="billboard-search" className="sr-only">
          Buscar eventos
        </label>
        <div className="relative flex-1 md:max-w-[520px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="billboard-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Busca eventos, artistas o recintos"
            className="h-[46px] w-full rounded-full border border-line bg-surface pl-12 pr-12 text-[15px] text-foreground shadow-raised placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-soft"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-canvas hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>

      {error && (
        <div role="alert" className="mt-6 flex flex-col gap-4 rounded-card bg-danger-soft p-5 text-danger sm:flex-row sm:items-center">
          <AlertCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
          <p className="flex-1 font-medium">{error}</p>
          <button type="button" onClick={loadEvents} className="btn-secondary btn-sm self-start sm:self-auto">
            Reintentar
          </button>
        </div>
      )}

      {isLoading && <BillboardSkeleton />}

      {!isLoading && !error && events.length === 0 && (
        <EmptyState
          title="Todavía no hay eventos"
          body="Cuando los organizadores publiquen nuevos eventos aparecerán aquí."
          action={
            <button type="button" onClick={loadEvents} className="btn-primary">
              Actualizar cartelera
            </button>
          }
        />
      )}

      {!isLoading && !error && events.length > 0 && isSearching && (
        <section aria-labelledby="results-title" className="mt-8">
          <h1 id="results-title" className="font-display text-[26px] font-extrabold tracking-[-0.02em] md:text-[34px]">
            Resultados para «{searchTerm.trim()}»
          </h1>
          <p className="mt-1 text-muted-foreground">
            {filteredEvents.length === 1 ? '1 evento encontrado' : `${filteredEvents.length} eventos encontrados`}
          </p>
          {filteredEvents.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {filteredEvents.map((event) => (
                <EventPosterCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Sin coincidencias"
              body="Prueba con otro artista, evento o recinto."
              action={
                <button type="button" onClick={() => setSearchTerm('')} className="btn-secondary">
                  Limpiar búsqueda
                </button>
              }
            />
          )}
        </section>
      )}

      {!isLoading && !error && events.length > 0 && !isSearching && (
        <>
          <FeaturedHero events={featured.length ? featured : upcoming.slice(0, 1)} />
          <EventRail events={upcoming} />
          {sellingFast.length > 0 && <SellingFast events={sellingFast} />}
          <OrganizerBand />
        </>
      )}
    </div>
  );
};

export default BillboardPage;
