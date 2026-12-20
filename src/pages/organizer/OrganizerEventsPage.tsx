import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import eventsApi from '../../api/events.api';
import { Event, EventStatus } from '../../types';
import { CalendarPlus, Calendar, MapPin, TrendingUp, Edit, Globe, XCircle, RefreshCw, Eye } from 'lucide-react';
import PageHeader, { EmptyState } from '../../components/ui/PageHeader';
import { Alert, Spinner } from '../../components/ui/Feedback';
import { EventImage } from '../../components/events/EventBits';
import { formatCount, formatShortDateTime } from '../../lib/format';
import { byDate, getCapacity } from '../../lib/events';
import { eventStatus } from '../../lib/status';

export const OrganizerEventsPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | EventStatus>('ALL');

  const fetchOrganizerEvents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await eventsApi.getOrganizerEvents();
      setEvents(data);
    } catch (err: any) {
      console.error('Error fetching organizer events:', err);
      setError('No se pudieron cargar tus eventos. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizerEvents();
  }, []);

  const handlePublish = async (event: Event) => {
    try {
      setActionError(null);
      setUpdatingId(event.id);
      await eventsApi.updateEventStatus(event.id, 'PUBLISHED');
      await fetchOrganizerEvents();
    } catch (err: any) {
      console.error('Error publishing event:', err);
      setActionError(`No se pudo publicar «${event.title}»: ${err.response?.data?.message || err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancel = async (event: Event) => {
    if (!window.confirm(`¿Estás seguro de cancelar el evento "${event.title}"?`)) return;
    try {
      setActionError(null);
      setUpdatingId(event.id);
      await eventsApi.updateEventStatus(event.id, 'CANCELLED');
      await fetchOrganizerEvents();
    } catch (err: any) {
      console.error('Error cancelling event:', err);
      setActionError(`No se pudo cancelar «${event.title}». Intenta nuevamente.`);
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    ALL: events.length,
    PUBLISHED: events.filter((e) => e.status === 'PUBLISHED').length,
    DRAFT: events.filter((e) => e.status === 'DRAFT').length,
    CANCELLED: events.filter((e) => e.status === 'CANCELLED').length,
  };
  const filters: { key: 'ALL' | EventStatus; label: string }[] = [
    { key: 'ALL', label: 'Todos' },
    { key: 'PUBLISHED', label: 'Publicados' },
    { key: 'DRAFT', label: 'Borradores' },
    { key: 'CANCELLED', label: 'Cancelados' },
  ];
  const visible = [...events].filter((e) => filter === 'ALL' || e.status === filter).sort(byDate);

  return (
    <div className="page-container pb-16 md:pb-20">
      <PageHeader
        title="Mis eventos"
        description="Publica tus eventos, controla su aforo y revisa las ventas."
        actions={
          <>
            <button type="button" onClick={fetchOrganizerEvents} className="btn-secondary btn-sm" disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Actualizar
            </button>
            <Link to="/organizer/events/new" className="btn-primary btn-sm">
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Crear evento
            </Link>
          </>
        }
      />

      {error && (
        <Alert
          tone="danger"
          className="mt-6"
          action={
            <button type="button" onClick={fetchOrganizerEvents} className="btn-secondary btn-sm">
              Reintentar
            </button>
          }
        >
          {error}
        </Alert>
      )}
      {actionError && (
        <Alert tone="danger" className="mt-6">
          {actionError}
        </Alert>
      )}

      {!isLoading && events.length > 0 && (
        <div role="tablist" aria-label="Filtrar por estado" className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`chip h-9 shrink-0 border px-4 text-sm transition-colors ${
                filter === f.key
                  ? 'border-foreground bg-foreground text-white'
                  : 'border-line bg-surface text-foreground hover:border-foreground'
              }`}
            >
              {f.label}
              <span className={`tabular ${filter === f.key ? 'text-white/70' : 'text-muted-foreground'}`}>{counts[f.key]}</span>
            </button>
          ))}
        </div>
      )}

      {isLoading && (
        <div className="mt-8 space-y-4" aria-busy="true" aria-label="Cargando eventos">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-36 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && !error && events.length === 0 && (
        <EmptyState
          icon={CalendarPlus}
          title="Todavía no creaste eventos"
          body="Configura tu primer evento con sus sectores, precios y aforo para abrir la venta."
          action={
            <Link to="/organizer/events/new" className="btn-primary">
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              Crear mi primer evento
            </Link>
          }
        />
      )}

      {!isLoading && events.length > 0 && visible.length === 0 && (
        <p className="mt-8 rounded-card bg-surface p-6 text-center text-muted-foreground shadow-raised">
          No hay eventos en este estado.
        </p>
      )}

      {!isLoading && visible.length > 0 && (
        <ul className="mt-5 space-y-4">
          {visible.map((event) => {
            const { total, sold, available } = getCapacity(event);
            const percentSold = total > 0 ? Math.round((sold / total) * 100) : 0;
            const isUpdating = updatingId === event.id;
            const status = eventStatus(event.status);
            const cancelled = event.status === 'CANCELLED';

            return (
              <li key={event.id} className="card p-4 sm:p-5">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <span className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-sunken sm:h-24 sm:w-24">
                      <EventImage src={event.image_url} width={240} soldOut={cancelled} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`chip h-7 px-2.5 text-xs ${status.className}`}>{status.label}</span>
                        <span className="text-[13px] text-muted-foreground">
                          {event.sectors?.length || 0} {event.sectors?.length === 1 ? 'sector' : 'sectores'}
                        </span>
                      </div>
                      <h2 className="mt-1.5 line-clamp-2 text-lg font-bold leading-snug text-foreground">{event.title}</h2>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatShortDateTime(event.event_date)}
                        </span>
                        <span className="flex min-w-0 items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{event.venue}</span>
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[14px] bg-canvas p-3.5 lg:w-56 lg:shrink-0">
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="text-muted-foreground">Vendido</span>
                      <span className="tabular font-bold text-foreground">{percentSold}%</span>
                    </div>
                    <div
                      className="mt-2 h-2 overflow-hidden rounded-full bg-surface-sunken"
                      role="progressbar"
                      aria-valuenow={percentSold}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Aforo vendido de ${event.title}`}
                    >
                      <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, percentSold)}%` }} />
                    </div>
                    <p className="tabular mt-1.5 text-xs text-muted-foreground">
                      {formatCount(sold)} de {formatCount(total)} · {formatCount(available)} libres
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4 lg:w-[440px] lg:shrink-0 lg:justify-end lg:border-t-0 lg:pt-0">
                    {event.status === 'DRAFT' && (
                      <button
                        type="button"
                        onClick={() => handlePublish(event)}
                        disabled={isUpdating}
                        className="btn btn-sm bg-success text-white hover:bg-success-hover"
                      >
                        {isUpdating ? <Spinner className="h-4 w-4" /> : <Globe className="h-4 w-4" aria-hidden="true" />}
                        Publicar
                      </button>
                    )}
                    <Link to={`/organizer/events/${event.id}/stats`} className="btn-secondary btn-sm">
                      <TrendingUp className="h-4 w-4" aria-hidden="true" />
                      Estadísticas
                    </Link>
                    <Link to={`/organizer/events/${event.id}/edit`} className="btn-secondary btn-sm">
                      <Edit className="h-4 w-4" aria-hidden="true" />
                      Editar
                    </Link>
                    <Link
                      to={`/events/${event.id}`}
                      target="_blank"
                      className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                      aria-label={`Ver página pública de ${event.title} (se abre en otra pestaña)`}
                      title="Ver página pública"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    {event.status === 'PUBLISHED' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(event)}
                        disabled={isUpdating}
                        className="btn btn-sm text-danger hover:bg-danger-soft"
                      >
                        {isUpdating ? <Spinner className="h-4 w-4" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}
                        Cancelar evento
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default OrganizerEventsPage;
