import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Event } from '../../types';
import { formatMoney } from '../../lib/format';
import { getAvailability, getMinPrice } from '../../lib/events';
import { AvailabilityChip, DateBadge, EventImage } from './EventBits';

interface EventPosterCardProps {
  event: Event;
  /** Clases de ancho/flex del contenedor (fila deslizable vs. grilla). */
  className?: string;
}

/** Tarjeta vertical de evento (DESIGN.md › Event Card). Toda la tarjeta es el enlace. */
export const EventPosterCard: React.FC<EventPosterCardProps> = ({ event, className = '' }) => {
  const availability = getAvailability(event);
  const soldOut = availability === 'sold-out';

  return (
    <Link
      to={`/events/${event.id}`}
      className={`card-interactive group flex flex-col overflow-hidden ${className}`}
      aria-label={`${event.title}, ${event.venue}${soldOut ? ', agotado' : ''}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-sunken">
        <EventImage
          src={event.image_url}
          width={600}
          soldOut={soldOut}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <DateBadge iso={event.event_date} className="absolute left-3 top-3" />
        <AvailabilityChip availability={availability} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.5em] text-[17px] font-bold leading-tight text-foreground">
          {event.title}
        </h3>
        <p className="mt-1.5 truncate text-sm text-muted-foreground">{event.venue}</p>

        <div className="mt-auto flex items-end justify-between pt-4">
          <p className="text-xs font-semibold text-muted-foreground">
            {soldOut ? 'Entradas' : 'Desde'}
            <span className="tabular mt-0.5 block text-base font-bold text-foreground">
              {soldOut ? 'Agotadas' : formatMoney(getMinPrice(event))}
            </span>
          </p>
          <span
            aria-hidden="true"
            className={`grid h-[38px] w-[38px] place-items-center rounded-full transition-colors duration-150 ${
              soldOut
                ? 'bg-sold-out-soft text-sold-out'
                : 'bg-brand-soft text-brand group-hover:bg-brand group-hover:text-white'
            }`}
          >
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EventPosterCard;
