import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import eventsApi from '../../api/events.api';
import ordersApi from '../../api/orders.api';
import { Event, EventSalesReport } from '../../types';
import { ChevronLeft, Calendar, MapPin, AlertCircle, RefreshCw } from 'lucide-react';
import PageHeader, { EmptyState } from '../../components/ui/PageHeader';
import { formatCount, formatMoney, formatShortDateTime } from '../../lib/format';
import { eventStatus } from '../../lib/status';

export const EventStatsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [event, setEvent] = useState<Event | null>(null);
  const [salesReport, setSalesReport] = useState<EventSalesReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const eventData = await eventsApi.getEventById(id);
      setEvent(eventData);

      try {
        const salesData = await ordersApi.getSalesByEvent(id);
        setSalesReport(salesData);
      } catch (salesErr) {
        console.warn('Could not fetch sales report directly from ms-orders:', salesErr);
      }
    } catch (err: any) {
      console.error('Error fetching event statistics:', err);
      setError('No se pudieron cargar las estadísticas del evento.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [id]);

  if (isLoading) {
    return (
      <div className="page-container py-8" aria-busy="true" aria-label="Cargando estadísticas">
        <div className="h-9 w-80 animate-pulse rounded-lg bg-surface-sunken" />
        <div className="card mt-8 h-44 animate-pulse" />
        <div className="card mt-6 h-72 animate-pulse" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="page-container py-16">
        <EmptyState
          icon={AlertCircle}
          tone="danger"
          title="Evento no encontrado"
          body={error || 'No se pudieron recuperar las métricas.'}
          action={
            <Link to="/organizer/events" className="btn-primary">
              Volver a mis eventos
            </Link>
          }
        />
      </div>
    );
  }

  // Totales desde el reporte de ventas o, si no está, desde los sectores del evento
  const totalCapacity = event.sectors?.reduce((acc, s) => acc + (s.capacity || 0), 0) || 0;
  const availableSpots = event.sectors?.reduce((acc, s) => acc + (s.available_spots || 0), 0) || 0;
  const computedSold =
    salesReport?.total_tickets_sold !== undefined ? salesReport.total_tickets_sold : Math.max(0, totalCapacity - availableSpots);
  const computedRevenue =
    salesReport?.total_revenue !== undefined
      ? Number(salesReport.total_revenue)
      : event.sectors?.reduce((acc, s) => {
          const soldSector = Math.max(0, s.capacity - s.available_spots);
          return acc + soldSector * Number(s.price);
        }, 0) || 0;

  const percentOccupancy = totalCapacity > 0 ? Math.round((computedSold / totalCapacity) * 100) : 0;
  const status = eventStatus(event.status);

  const sectorRows = (event.sectors ?? []).map((sector) => {
    const matchingSales = salesReport?.sectors?.find((s) => s.sector_id === sector.id);
    const sold = matchingSales ? matchingSales.tickets_sold : Math.max(0, sector.capacity - sector.available_spots);
    const revenue = matchingSales ? Number(matchingSales.revenue) : sold * Number(sector.price);
    const pct = sector.capacity > 0 ? Math.round((sold / sector.capacity) * 100) : 0;
    return { sector, sold, revenue, pct };
  });

  const metrics = [
    { label: 'Recaudación', value: formatMoney(computedRevenue), hint: 'Ingresos por venta de entradas' },
    { label: 'Entradas vendidas', value: formatCount(computedSold), hint: `de ${formatCount(totalCapacity)} de aforo` },
    { label: 'Disponibles', value: formatCount(availableSpots), hint: 'Todavía a la venta' },
    ...(salesReport?.total_orders !== undefined
      ? [{ label: 'Órdenes', value: formatCount(salesReport.total_orders), hint: 'Compras registradas' }]
      : []),
  ];

  return (
    <div className="page-container pb-16 md:pb-20">
      <PageHeader
        title={event.title}
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className={`chip h-7 px-2.5 text-xs ${status.className}`}>{status.label}</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {formatShortDateTime(event.event_date)}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {event.venue}
            </span>
          </span>
        }
        before={
          <Link
            to="/organizer/events"
            className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Volver a mis eventos
          </Link>
        }
        actions={
          <button type="button" onClick={fetchStats} className="btn-secondary btn-sm">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Actualizar
          </button>
        }
      />

      {/* Resumen */}
      <section className="card mt-8 p-5 sm:p-8" aria-labelledby="summary-title">
        <h2 id="summary-title" className="sr-only">
          Resumen de ventas
        </h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {metrics.map((m, i) => (
            <div key={m.label} className={i > 0 ? 'lg:pl-6' : ''}>
              <dt className="text-sm font-semibold text-muted-foreground">{m.label}</dt>
              <dd className="tabular mt-1 font-display text-[26px] font-bold leading-tight tracking-[-0.01em] md:text-[30px]">
                {m.value}
              </dd>
              <dd className="mt-0.5 text-[13px] text-muted-foreground">{m.hint}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-line pt-6">
          <div className="flex items-baseline justify-between">
            <p className="font-semibold text-foreground">Ocupación del aforo</p>
            <p className="tabular font-display text-[22px] font-bold">{percentOccupancy}%</p>
          </div>
          <div
            className="mt-3 h-3 overflow-hidden rounded-full bg-surface-sunken"
            role="progressbar"
            aria-valuenow={percentOccupancy}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Ocupación del aforo"
          >
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, percentOccupancy)}%` }} />
          </div>
        </div>
      </section>

      {/* Desglose por sector */}
      <section className="card mt-6 p-5 sm:p-8" aria-labelledby="sectors-title">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="sectors-title" className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
            Ventas por sector
          </h2>
          <span className="text-sm text-muted-foreground">
            {sectorRows.length} {sectorRows.length === 1 ? 'sector' : 'sectores'}
          </span>
        </div>

        {sectorRows.length === 0 ? (
          <p className="mt-6 rounded-[14px] bg-canvas p-4 text-sm text-muted-foreground">
            Este evento todavía no tiene sectores configurados.
          </p>
        ) : (
          <>
            {/* Tabla (escritorio) */}
            <div className="mt-6 hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[15px]">
                <thead>
                  <tr className="border-b border-line text-[13px] text-muted-foreground">
                    <th scope="col" className="pb-3 pr-4 font-semibold">Sector</th>
                    <th scope="col" className="pb-3 pr-4 text-right font-semibold">Precio</th>
                    <th scope="col" className="w-[34%] pb-3 pr-4 font-semibold">Vendidas / aforo</th>
                    <th scope="col" className="pb-3 pr-4 text-right font-semibold">Disponibles</th>
                    <th scope="col" className="pb-3 text-right font-semibold">Recaudación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {sectorRows.map(({ sector, sold, revenue, pct }) => (
                    <tr key={sector.id}>
                      <th scope="row" className="py-4 pr-4 font-bold text-foreground">
                        {sector.name}
                      </th>
                      <td className="tabular py-4 pr-4 text-right text-muted-foreground">{formatMoney(sector.price)}</td>
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, pct)}%` }} />
                          </div>
                          <span className="tabular w-[7.5rem] shrink-0 text-right text-sm">
                            <span className="font-semibold text-foreground">{formatCount(sold)}</span>
                            <span className="text-muted-foreground"> / {formatCount(sector.capacity)}</span>
                          </span>
                          <span className="tabular w-11 shrink-0 text-right text-sm font-bold">{pct}%</span>
                        </div>
                      </td>
                      <td className="tabular py-4 pr-4 text-right text-muted-foreground">{formatCount(sector.available_spots)}</td>
                      <td className="tabular py-4 text-right font-bold text-foreground">{formatMoney(revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Lista (móvil) */}
            <ul className="mt-5 space-y-3 md:hidden">
              {sectorRows.map(({ sector, sold, revenue, pct }) => (
                <li key={sector.id} className="rounded-[14px] bg-canvas p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-bold text-foreground">{sector.name}</p>
                    <p className="tabular font-bold">{formatMoney(revenue)}</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-sunken">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, pct)}%` }} />
                  </div>
                  <p className="tabular mt-2 flex justify-between text-[13px] text-muted-foreground">
                    <span>
                      {formatCount(sold)} / {formatCount(sector.capacity)} vendidas · {pct}%
                    </span>
                    <span>{formatMoney(sector.price)} c/u</span>
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
};

export default EventStatsPage;
