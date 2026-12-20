import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import eventsApi from '../../api/events.api';
import { ChevronLeft, Save } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import { Alert, Spinner } from '../../components/ui/Feedback';
import { EventInfoFields, EventPreview, type EventInfoValues } from '../../components/organizer/EventFormParts';

export const EditEventPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [venue, setVenue] = useState<string>('');
  const [eventDate, setEventDate] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');

  useEffect(() => {
    if (!id) return;
    const loadEvent = async () => {
      setIsLoading(true);
      try {
        const data = await eventsApi.getEventById(id);
        setTitle(data.title);
        setDescription(data.description || '');
        setVenue(data.venue);
        setImageUrl(data.image_url || '');

        if (data.event_date) {
          const d = new Date(data.event_date);
          const pad = (n: number) => String(n).padStart(2, '0');
          const localIso = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
          setEventDate(localIso);
        }
      } catch (err: any) {
        console.error('Error fetching event for edit:', err);
        setErrorMessage('No se pudo cargar el evento para edición.');
      } finally {
        setIsLoading(false);
      }
    };
    loadEvent();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const formattedDate = new Date(eventDate).toISOString();
      await eventsApi.updateEvent(id, {
        title: title.trim(),
        description: description.trim(),
        venue: venue.trim(),
        event_date: formattedDate,
        image_url: imageUrl.trim(),
      });

      navigate('/organizer/events');
    } catch (err: any) {
      console.error('Error updating event:', err);
      setErrorMessage(err.response?.data?.message || 'Error al actualizar el evento.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-container py-8" aria-busy="true" aria-label="Cargando evento">
        <div className="h-9 w-72 animate-pulse rounded-lg bg-surface-sunken" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="card h-[520px] animate-pulse lg:col-span-8" />
          <div className="card h-80 animate-pulse lg:col-span-4" />
        </div>
      </div>
    );
  }

  const infoValues: EventInfoValues = { title, eventDate, venue, imageUrl, description };
  const setInfo = (field: keyof EventInfoValues, value: string) => {
    const setters: Record<keyof EventInfoValues, (v: string) => void> = {
      title: setTitle,
      eventDate: setEventDate,
      venue: setVenue,
      imageUrl: setImageUrl,
      description: setDescription,
    };
    setters[field](value);
  };

  return (
    <div className="page-container pb-16 md:pb-20">
      <PageHeader
        title="Editar evento"
        description="Actualiza la información pública, la imagen o el recinto del evento."
        before={
          <Link
            to="/organizer/events"
            className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Volver a mis eventos
          </Link>
        }
      />

      {errorMessage && (
        <Alert tone="danger" className="mt-6">
          {errorMessage}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <section className="card p-5 sm:p-8 lg:col-span-8" aria-labelledby="info-title">
          <h2 id="info-title" className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
            Información general
          </h2>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">
            Lo que verá el público en la cartelera y en el detalle del evento.
          </p>
          <EventInfoFields values={infoValues} onChange={setInfo} />
        </section>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <EventPreview values={infoValues} />
          <div className="card flex flex-col gap-3 p-5">
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? <Spinner /> : <Save className="h-4 w-4" aria-hidden="true" />}
              Guardar cambios
            </button>
            <Link to="/organizer/events" className="btn-secondary w-full">
              Cancelar
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default EditEventPage;
