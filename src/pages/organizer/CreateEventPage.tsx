import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import eventsApi from '../../api/events.api';
import { SectorCreate } from '../../types';
import { Plus, Trash2, ChevronLeft, Globe, Save } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import TextField from '../../components/ui/TextField';
import { Alert, Spinner } from '../../components/ui/Feedback';
import { EventInfoFields, EventPreview, type EventInfoValues } from '../../components/organizer/EventFormParts';
import { formatCount, formatMoney } from '../../lib/format';

export const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();

  // General event info
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [venue, setVenue] = useState<string>('');
  const [eventDate, setEventDate] = useState<string>('2026-12-15T20:00');
  const [imageUrl, setImageUrl] = useState<string>(
    'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80'
  );

  // Dynamic sectors
  const [sectors, setSectors] = useState<SectorCreate[]>([
    { name: 'General', capacity: 300, price: 80.0 },
    { name: 'VIP', capacity: 100, price: 200.0 },
  ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAddSector = () => {
    setSectors([
      ...sectors,
      {
        name: `Sector ${String.fromCharCode(65 + sectors.length)}`,
        capacity: 100,
        price: 150.0,
      },
    ]);
  };

  const handleRemoveSector = (index: number) => {
    if (sectors.length <= 1) {
      alert('El evento debe tener al menos un sector configurado.');
      return;
    }
    setSectors(sectors.filter((_, i) => i !== index));
  };

  const handleSectorChange = (
    index: number,
    field: keyof SectorCreate,
    value: string | number
  ) => {
    const updated = [...sectors];
    if (field === 'capacity') {
      updated[index].capacity = Math.max(1, parseInt(String(value), 10) || 1);
    } else if (field === 'price') {
      updated[index].price = Math.max(0, parseFloat(String(value)) || 0);
    } else {
      updated[index].name = String(value);
    }
    setSectors(updated);
  };

  const handleSubmit = async (publishImmediately: boolean) => {
    if (!title.trim() || !venue.trim() || !eventDate) {
      setErrorMessage('Por favor completa todos los campos requeridos (título, fecha y recinto).');
      return;
    }

    if (sectors.length === 0) {
      setErrorMessage('Debes agregar al menos un sector con capacidad y precio.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      // Ensure ISO string with timezone
      const formattedDate = new Date(eventDate).toISOString();

      const created = await eventsApi.createEvent({
        title: title.trim(),
        description: description.trim(),
        venue: venue.trim(),
        event_date: formattedDate,
        image_url: imageUrl.trim(),
        sectors,
      });

      if (publishImmediately) {
        await eventsApi.updateEventStatus(created.id, 'PUBLISHED');
      }

      navigate('/organizer/events');
    } catch (err: any) {
      console.error('Error creating event:', err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        'Error al crear el evento. Verifica los campos ingresados.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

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

  const totalCapacity = sectors.reduce((sum, s) => sum + Number(s.capacity || 0), 0);
  const maxRevenue = sectors.reduce((sum, s) => sum + Number(s.capacity || 0) * Number(s.price || 0), 0);
  const minPrice = sectors.length ? Math.min(...sectors.map((s) => Number(s.price || 0))) : 0;

  const actions = (
    <div className="flex flex-col gap-3">
      <button type="button" disabled={isSubmitting} onClick={() => handleSubmit(true)} className="btn-primary w-full">
        {isSubmitting ? <Spinner /> : <Globe className="h-4 w-4" aria-hidden="true" />}
        Guardar y publicar
      </button>
      <button type="button" disabled={isSubmitting} onClick={() => handleSubmit(false)} className="btn-secondary w-full">
        <Save className="h-4 w-4" aria-hidden="true" />
        Guardar como borrador
      </button>
    </div>
  );

  return (
    <div className="page-container pb-16 md:pb-20">
      <PageHeader
        title="Crear evento"
        description="Completa la información del evento y define sus sectores, aforo y precios."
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

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="card p-5 sm:p-8" aria-labelledby="info-title">
            <h2 id="info-title" className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
              Información general
            </h2>
            <p className="mb-6 mt-1 text-sm text-muted-foreground">Lo que verá el público en la cartelera y en el detalle.</p>
            <EventInfoFields values={infoValues} onChange={setInfo} />
          </section>

          <section className="card p-5 sm:p-8" aria-labelledby="sectors-title">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 id="sectors-title" className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
                  Sectores y aforo
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">Cada zona del recinto con su capacidad y precio en bolivianos (BOB).</p>
              </div>
              <button type="button" onClick={handleAddSector} className="btn-secondary btn-sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Agregar sector
              </button>
            </div>

            <ul className="mt-6 space-y-3">
              {sectors.map((sector, index) => (
                <li key={index} className="grid grid-cols-2 items-end gap-3 rounded-[14px] bg-canvas p-4 sm:grid-cols-12">
                  <TextField
                    label="Nombre"
                    required
                    value={sector.name}
                    onChange={(e) => handleSectorChange(index, 'name', e.target.value)}
                    placeholder="VIP, Platea, General"
                    className="col-span-2 sm:col-span-5"
                  />
                  <TextField
                    label="Capacidad"
                    type="number"
                    min={1}
                    required
                    value={sector.capacity}
                    onChange={(e) => handleSectorChange(index, 'capacity', e.target.value)}
                    className="sm:col-span-3 [&_input]:tabular"
                  />
                  <TextField
                    label="Precio (BOB)"
                    type="number"
                    step="0.5"
                    min={0}
                    required
                    value={sector.price}
                    onChange={(e) => handleSectorChange(index, 'price', e.target.value)}
                    className="sm:col-span-3 [&_input]:tabular"
                  />
                  <div className="col-span-2 flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => handleRemoveSector(index)}
                      disabled={sectors.length <= 1}
                      aria-label={`Eliminar sector ${sector.name || index + 1}`}
                      title="Eliminar sector"
                      className="grid h-[46px] w-[46px] place-items-center rounded-full text-muted-foreground transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <EventPreview values={infoValues} minPrice={minPrice} />
          <div className="card p-5">
            <dl className="space-y-2 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Sectores</dt>
                <dd className="tabular font-semibold">{sectors.length}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Aforo total</dt>
                <dd className="tabular font-semibold">{formatCount(totalCapacity)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Recaudación si se agota</dt>
                <dd className="tabular font-semibold">{formatMoney(maxRevenue)}</dd>
              </div>
            </dl>
            <div className="mt-5 border-t border-line pt-5">{actions}</div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CreateEventPage;
