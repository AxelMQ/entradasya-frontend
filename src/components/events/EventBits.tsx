import React from 'react';
import { dateBadge } from '../../lib/format';
import { FALLBACK_EVENT_IMAGE, sizedImage, type Availability } from '../../lib/events';

/** Etiqueta blanca de fecha: día en Bricolage + mes en rojo (DESIGN.md › Event Card). */
export const DateBadge: React.FC<{ iso: string; className?: string }> = ({ iso, className = '' }) => {
  const { day, month } = dateBadge(iso);
  return (
    <span
      className={`inline-flex min-w-[46px] flex-col items-center rounded-xl bg-surface px-2.5 py-1.5 text-center shadow-raised ${className}`}
    >
      <span className="font-display text-[22px] font-bold leading-none text-foreground">{day}</span>
      <span className="mt-0.5 text-[11px] font-bold tracking-[0.06em] text-brand">{month}</span>
    </span>
  );
};

const AVAILABILITY_CHIP: Record<Exclude<Availability, 'available'>, { label: string; className: string }> = {
  low: { label: 'Pocos cupos', className: 'bg-spotlight text-ink' },
  'sold-out': { label: 'Agotado', className: 'bg-sold-out-soft text-sold-out' },
};

/** Chip de disponibilidad; no renderiza nada cuando hay cupos normales. */
export const AvailabilityChip: React.FC<{ availability: Availability; className?: string; label?: string }> = ({
  availability,
  className = '',
  label,
}) => {
  if (availability === 'available') return null;
  const chip = AVAILABILITY_CHIP[availability];
  return <span className={`chip ${chip.className} ${className}`}>{label ?? chip.label}</span>;
};

interface EventImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  width?: number;
  soldOut?: boolean;
}

/** Imagen de evento con respaldo si falla la carga; en gris cuando está agotado. */
export const EventImage: React.FC<EventImageProps> = ({ src, width = 800, soldOut, className = '', alt = '', ...rest }) => (
  <img
    src={sizedImage(src, width)}
    alt={alt}
    loading="lazy"
    decoding="async"
    onError={(e) => {
      const img = e.currentTarget;
      if (img.src !== FALLBACK_EVENT_IMAGE) img.src = FALLBACK_EVENT_IMAGE;
    }}
    className={`h-full w-full object-cover ${soldOut ? 'grayscale opacity-75' : ''} ${className}`}
    {...rest}
  />
);
