import React from 'react';
import { Calendar, Image as ImageIcon, MapPin, Type } from 'lucide-react';
import TextField, { TextAreaField } from '../ui/TextField';
import { DateBadge, EventImage } from '../events/EventBits';
import { formatMoney, formatShortDateTime } from '../../lib/format';

export interface EventInfoValues {
  title: string;
  eventDate: string; // valor de <input type="datetime-local">
  venue: string;
  imageUrl: string;
  description: string;
}

interface EventInfoFieldsProps {
  values: EventInfoValues;
  onChange: (field: keyof EventInfoValues, value: string) => void;
}

/** Campos de información general compartidos por Crear y Editar evento. */
export const EventInfoFields: React.FC<EventInfoFieldsProps> = ({ values, onChange }) => (
  <div className="space-y-4">
    <TextField
      label="Título del evento"
      icon={Type}
      required
      value={values.title}
      onChange={(e) => onChange('title', e.target.value)}
      placeholder="Ej. Concierto de Rock Nacional 2026"
    />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <TextField
        label="Fecha y hora"
        icon={Calendar}
        type="datetime-local"
        required
        value={values.eventDate}
        onChange={(e) => onChange('eventDate', e.target.value)}
      />
      <TextField
        label="Recinto o dirección"
        icon={MapPin}
        required
        value={values.venue}
        onChange={(e) => onChange('venue', e.target.value)}
        placeholder="Ej. Teatro al Aire Libre"
      />
    </div>
    <TextField
      label="Imagen del evento (URL)"
      icon={ImageIcon}
      type="url"
      value={values.imageUrl}
      onChange={(e) => onChange('imageUrl', e.target.value)}
      placeholder="https://images.unsplash.com/..."
      hint="Usa una foto horizontal; se recorta automáticamente en la cartelera."
    />
    <TextAreaField
      label="Descripción"
      rows={5}
      value={values.description}
      onChange={(e) => onChange('description', e.target.value)}
      placeholder="Artistas, horarios de ingreso, accesos y recomendaciones…"
    />
  </div>
);

interface EventPreviewProps {
  values: EventInfoValues;
  minPrice?: number;
}

/** Vista previa en vivo de cómo se verá el evento en la cartelera. */
export const EventPreview: React.FC<EventPreviewProps> = ({ values, minPrice }) => {
  const iso = values.eventDate ? new Date(values.eventDate).toISOString() : new Date().toISOString();
  return (
    <div>
      <p className="mb-3 text-[13px] font-semibold text-muted-foreground">Así se verá en la cartelera</p>
      <div className="card overflow-hidden">
        <div className="relative aspect-[16/10] bg-surface-sunken">
          {values.imageUrl ? (
            <EventImage key={values.imageUrl} src={values.imageUrl} width={800} />
          ) : (
            <span className="grid h-full place-items-center text-muted-foreground">
              <ImageIcon className="h-8 w-8" aria-hidden="true" />
            </span>
          )}
          {values.eventDate && <DateBadge iso={iso} className="absolute left-3 top-3" />}
        </div>
        <div className="p-4">
          <p className="line-clamp-2 text-[17px] font-bold leading-tight text-foreground">
            {values.title || 'Título del evento'}
          </p>
          <p className="mt-1 truncate text-sm text-muted-foreground">{values.venue || 'Recinto'}</p>
          <div className="mt-3 flex items-end justify-between text-xs text-muted-foreground">
            <span>{values.eventDate ? formatShortDateTime(iso) : 'Fecha por definir'}</span>
            {minPrice !== undefined && (
              <span className="text-right font-semibold">
                Desde
                <span className="tabular block text-base font-bold text-foreground">{formatMoney(minPrice)}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
