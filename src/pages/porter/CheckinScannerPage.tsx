import React, { useEffect, useRef, useState } from 'react';
import eventsApi from '../../api/events.api';
import checkinApi from '../../api/checkin.api';
import { Event, CheckinScanResult, CheckinHistoryItem } from '../../types';
import { Html5Qrcode } from 'html5-qrcode';
import { QrCode, Camera, CheckCircle, XCircle, Users, Search, RefreshCw, AlertTriangle, History, Volume2, ChevronDown } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader';
import TextField from '../../components/ui/TextField';
import { Alert, Spinner } from '../../components/ui/Feedback';
import { formatCount, formatShortDateTime, formatTime } from '../../lib/format';

export const CheckinScannerPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [totalCheckedIn, setTotalCheckedIn] = useState<number>(0);
  const [recentScans, setRecentScans] = useState<CheckinHistoryItem[]>([]);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const qrScannerRef = useRef<Html5Qrcode | null>(null);

  // Manual fallback input
  const [manualCode, setManualCode] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Semáforo Gigante Modal / Overlay y Bloqueo de Escaneo Continuo
  const [verdict, setVerdict] = useState<CheckinScanResult | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const autoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Referencias mutables para evitar trampas de clausura en el callback de html5-qrcode
  const isScanningLockedRef = useRef<boolean>(false);
  const lastScannedCodeRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);
  const selectedEventIdRef = useRef<string>(selectedEventId);

  // Mantener selectedEventIdRef sincronizado
  useEffect(() => {
    selectedEventIdRef.current = selectedEventId;
  }, [selectedEventId]);

  // Load events for dropdown
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const list = await eventsApi.getEvents();
        setEvents(list);
        if (list.length > 0) {
          setSelectedEventId(list[0].id);
        }
      } catch (err) {
        console.error('Error loading events for checkin:', err);
      }
    };
    loadEvents();
  }, []);

  // When selected event changes, update live stats and history
  const loadEventStatsAndHistory = async (eventId: string) => {
    if (!eventId) return;
    try {
      const stats = await checkinApi.getEventStats(eventId);
      setTotalCheckedIn(stats.total_checked_in || 0);

      const history = await checkinApi.getEventHistory(eventId);
      setRecentScans(history);
    } catch (err) {
      console.warn('Could not load checkin stats or history:', err);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      loadEventStatsAndHistory(selectedEventId);
    }
  }, [selectedEventId]);

  // Audio tone feedback
  const playSound = (type: 'ACCEPTED' | 'REJECTED') => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'ACCEPTED') {
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.setValueAtTime(880.0, ctx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.35);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220.0, ctx.currentTime); // A3
        osc.frequency.setValueAtTime(164.81, ctx.currentTime + 0.15); // E3
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.45);
      }
    } catch {
      // AudioContext not allowed or not supported, ignore silently
    }
  };

  // Cerrar overlay y reanudar el escáner con cooldown de protección
  const handleDismissVerdict = () => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    setVerdict(null);
    setCountdown(0);

    // Reanudar cámara si está activa
    if (qrScannerRef.current && qrScannerRef.current.isScanning) {
      try {
        qrScannerRef.current.resume();
      } catch (err) {
        console.warn('Error al reanudar cámara:', err);
      }
    }

    // Cooldown de gracia de 1.2s para evitar re-lectura inmediata del mismo boleto físico
    setTimeout(() => {
      isScanningLockedRef.current = false;
      lastScannedCodeRef.current = '';
    }, 1200);
  };

  // Process ticket scan code
  const handleVerifyCode = async (ticketCode: string) => {
    const cleanCode = ticketCode.trim();
    const currentEventId = selectedEventIdRef.current || selectedEventId;
    if (!cleanCode || !currentEventId) return;

    // Bloquear inmediatamente el escáner para evitar lecturas concurrentes o bucles
    isScanningLockedRef.current = true;
    lastScannedCodeRef.current = cleanCode;
    lastScanTimeRef.current = Date.now();

    // Pausar procesamiento de video de la cámara de inmediato
    if (qrScannerRef.current && qrScannerRef.current.isScanning) {
      try {
        qrScannerRef.current.pause(true);
      } catch (e) {
        console.warn('Error al pausar cámara:', e);
      }
    }

    setIsProcessing(true);
    setCameraError(null);

    try {
      const result = await checkinApi.scanTicket({
        ticket_code: cleanCode,
        event_id: currentEventId,
      });

      setVerdict(result);
      playSound(result.result);

      // Refresh counters and history
      loadEventStatsAndHistory(currentEventId);

      // Limpiar temporizadores anteriores
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

      // Si es aceptado, mantener bloqueo y cuenta regresiva visible de 4 segundos
      if (result.result === 'ACCEPTED') {
        let remaining = 4;
        setCountdown(remaining);
        countdownIntervalRef.current = setInterval(() => {
          remaining -= 1;
          setCountdown(remaining);
          if (remaining <= 0) {
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            handleDismissVerdict();
          }
        }, 1000);
      }
    } catch (err: any) {
      console.error('Scan error:', err);
      const fallbackResult: CheckinScanResult = {
        result: 'REJECTED',
        reason: 'ERROR_CONEXION',
        message: 'No se pudo validar el boleto con el servidor.',
      };
      setVerdict(fallbackResult);
      playSound('REJECTED');
    } finally {
      setIsProcessing(false);
      setManualCode('');
    }
  };

  // Start Camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!qrScannerRef.current) {
        qrScannerRef.current = new Html5Qrcode('qr-reader-container');
      }

      await qrScannerRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          const now = Date.now();
          // Bloqueo estricto contra escaneos continuos o concurrentes
          if (isScanningLockedRef.current) return;
          if (
            decodedText === lastScannedCodeRef.current &&
            now - lastScanTimeRef.current < 4000
          ) {
            return;
          }

          handleVerifyCode(decodedText);
        },
        () => {
          // Frame read ignore
        }
      );
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera start failed or permission denied:', err);
      setCameraError('No se pudo acceder a la cámara. Usa el campo manual o verifica permisos.');
      setIsCameraActive(false);
    }
  };

  // Stop Camera
  const stopCamera = async () => {
    isScanningLockedRef.current = false;
    lastScannedCodeRef.current = '';
    if (qrScannerRef.current && qrScannerRef.current.isScanning) {
      try {
        await qrScannerRef.current.stop();
        qrScannerRef.current.clear();
      } catch (err) {
        console.warn('Error stopping camera:', err);
      }
    }
    setIsCameraActive(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (qrScannerRef.current && qrScannerRef.current.isScanning) {
        qrScannerRef.current.stop().catch(() => {}).finally(() => {
          qrScannerRef.current?.clear();
        });
      }
    };
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      handleVerifyCode(manualCode);
    }
  };

  const verdictTone = !verdict
    ? null
    : verdict.result === 'ACCEPTED'
    ? { bg: 'bg-success', icon: CheckCircle, title: 'Ingreso permitido' }
    : verdict.reason === 'ALREADY_USED'
    ? { bg: 'bg-warning', icon: AlertTriangle, title: 'Entrada ya usada' }
    : { bg: 'bg-danger', icon: XCircle, title: 'Acceso denegado' };

  const rejectionText = (v: CheckinScanResult) =>
    v.reason === 'ALREADY_USED'
      ? `Se registró ${v.first_used_at ? `a las ${formatTime(v.first_used_at)}` : 'anteriormente'}${
          v.first_porter ? ` por ${v.first_porter}` : ''
        }.`
      : v.reason === 'EVENT_MISMATCH'
      ? 'La entrada pertenece a otro evento.'
      : v.reason === 'INVALID_CODE'
      ? 'El código no existe o no es válido.'
      : v.message || 'Entrada no autorizada.';

  const selectedEvent = events.find((ev) => ev.id === selectedEventId);

  return (
    <div className="page-container pb-16 md:pb-20">
      {/* Resultado a pantalla completa */}
      {verdict && verdictTone && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="verdict-title"
          className={`fixed inset-0 z-[60] flex cursor-pointer select-none flex-col items-center justify-center p-6 text-center text-white ${verdictTone.bg}`}
          onClick={handleDismissVerdict}
        >
          <verdictTone.icon
            className="h-28 w-28 motion-safe:animate-[verdict-in_320ms_cubic-bezier(0.22,1,0.36,1)] sm:h-36 sm:w-36"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <h1
            id="verdict-title"
            className="mt-4 font-display text-h1 font-extrabold uppercase leading-none tracking-[-0.01em] sm:text-display"
          >
            {verdictTone.title}
          </h1>

          {verdict.result === 'ACCEPTED' ? (
            <div className="mt-6 w-full max-w-md space-y-3">
              <div className="rounded-2xl bg-white/15 px-6 py-5">
                <span className="block text-sm font-semibold text-white/80">Sector</span>
                <span className="block font-display text-display-sm font-extrabold uppercase leading-tight sm:text-display">
                  {verdict.sector_name || 'General'}
                </span>
              </div>
              <div className="rounded-2xl bg-white/15 px-5 py-3">
                <p className="text-xl font-bold">{verdict.customer_name || 'Titular de la entrada'}</p>
                <p className="mt-0.5 font-mono text-sm text-white/85">{verdict.ticket_code}</p>
              </div>
            </div>
          ) : (
            <div className="mt-6 w-full max-w-lg space-y-3">
              <p className="rounded-2xl bg-white/15 px-6 py-5 text-2xl font-bold leading-snug sm:text-h3">
                {rejectionText(verdict)}
              </p>
              {verdict.ticket_code && (
                <p className="font-mono text-sm text-white/85">Código escaneado: {verdict.ticket_code}</p>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-col items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={handleDismissVerdict}
              autoFocus
              className="btn h-14 bg-white px-8 text-lg text-ink hover:bg-white/90 focus-visible:outline-white"
            >
              Escanear siguiente
              {verdict.result === 'ACCEPTED' && countdown > 0 && (
                <span className="tabular rounded-full bg-success-soft px-2.5 py-0.5 text-sm font-bold text-success-deep">
                  {countdown}s
                </span>
              )}
            </button>
            <span className="text-sm text-white/80">o toca cualquier parte de la pantalla</span>
          </div>
        </div>
      )}

      <PageHeader
        title="Control de puerta"
        description="Escanea el código QR de cada entrada o escribe su código."
        actions={
          <span className="chip bg-surface text-muted-foreground shadow-raised">
            <Volume2 className="h-4 w-4 text-brand" aria-hidden="true" />
            Sonido activado
          </span>
        }
      />

      <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start">
        {/* Evento y contador */}
        <div className="contents lg:order-2 lg:col-span-5 lg:block lg:space-y-6">
        <section className="card order-1 p-4 sm:p-5" aria-label="Evento en puerta">
          <label htmlFor="event-select" className="mb-1.5 block text-sm font-semibold text-foreground">
            Evento en puerta
          </label>
          <div className="relative">
            <select
              id="event-select"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="h-[46px] w-full appearance-none rounded-[10px] border border-line bg-surface pl-4 pr-10 text-body font-medium text-foreground hover:border-foreground/30 focus:border-brand focus:outline-none focus:ring-[3px] focus:ring-brand-soft"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          </div>
          {selectedEvent && (
            <p className="mt-1.5 truncate text-label text-muted-foreground">
              {selectedEvent.venue} · {formatShortDateTime(selectedEvent.event_date)}
            </p>
          )}

          <div className="mt-4 flex items-center justify-between rounded-[14px] bg-success-soft px-4 py-3.5">
            <span className="flex items-center gap-2 font-semibold text-success-deep">
              <Users className="h-5 w-5" aria-hidden="true" />
              Ingresados
            </span>
            <span className="tabular font-display text-h2 font-bold leading-none text-success-deep" aria-live="polite">
              {formatCount(totalCheckedIn)}
            </span>
          </div>
        </section>

        {/* Historial */}
        <section className="card order-4 p-4 sm:p-5" aria-labelledby="history-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="history-title" className="flex items-center gap-2 font-display text-h4 font-extrabold tracking-[-0.02em]">
              <History className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              Últimos escaneos
            </h2>
            <button
              type="button"
              onClick={() => selectedEventId && loadEventStatsAndHistory(selectedEventId)}
              className="btn btn-sm px-3 text-muted-foreground hover:bg-canvas hover:text-foreground"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Recargar
            </button>
          </div>

          {recentScans.length > 0 ? (
            <ul className="mt-4 divide-y divide-line">
              {recentScans.slice(0, 5).map((scan) => {
                const accepted = scan.status === 'ACCEPTED';
                return (
                  <li key={scan.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-mono text-sm font-semibold text-foreground">{scan.ticket_code}</span>
                        <span className="truncate text-sm text-muted-foreground">{scan.customer_name || 'Asistente'}</span>
                      </p>
                      <p className="mt-0.5 text-label text-muted-foreground">
                        {formatTime(scan.checked_in_at)} · {scan.sector_name || 'General'}
                      </p>
                    </div>
                    <span
                      className={`chip h-7 shrink-0 px-2.5 text-xs ${
                        accepted ? 'bg-success-soft text-success-deep' : 'bg-danger-soft text-danger'
                      }`}
                    >
                      {accepted ? 'Aceptada' : 'Rechazada'}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-[14px] bg-canvas p-4 text-center text-sm text-muted-foreground">
              Todavía no hay escaneos para este evento.
            </p>
          )}
        </section>
        </div>

        {/* Escáner */}
        <div className="contents lg:order-1 lg:col-span-7 lg:block lg:space-y-6">
          <section className="card order-2 p-4 sm:p-6" aria-labelledby="scanner-title">
            <div className="flex items-center justify-between gap-3">
              <h2 id="scanner-title" className="flex items-center gap-2 font-display text-h4 font-extrabold tracking-[-0.02em]">
                <Camera className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                Lector QR
              </h2>
              {isCameraActive && (
                <button type="button" onClick={stopCamera} className="btn-secondary btn-sm">
                  Detener cámara
                </button>
              )}
            </div>

            {cameraError && (
              <Alert tone="warning" className="mt-4">
                {cameraError}
              </Alert>
            )}

            {/* Visor */}
            <div className={`relative mx-auto mt-5 aspect-square w-full max-w-[360px] overflow-hidden rounded-[20px] ${isCameraActive ? 'bg-ink' : 'bg-canvas'}`}>
              <div id="qr-reader-container" className="h-full w-full" />


              {!isCameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
                  <QrCode className="h-16 w-16 text-muted-foreground" aria-hidden="true" />
                  <p className="max-w-[24ch] text-sm text-muted-foreground">
                    Activa la cámara y apunta al código QR de la entrada.
                  </p>
                  <button type="button" onClick={startCamera} className="btn-primary">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Activar cámara
                  </button>
                </div>
              )}

              {/* Esquinas del encuadre */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-6">
                {['left-0 top-0 border-l-4 border-t-4 rounded-tl-xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-xl', 'bottom-0 left-0 border-b-4 border-l-4 rounded-bl-xl', 'bottom-0 right-0 border-b-4 border-r-4 rounded-br-xl'].map((c) => (
                  <span key={c} className={`absolute h-10 w-10 ${isCameraActive ? 'border-white' : 'border-foreground/15'} ${c}`} />
                ))}
              </div>
              {isCameraActive && (
                <div className="pointer-events-none absolute inset-x-8 h-0.5 rounded-full bg-brand animate-scan-laser" aria-hidden="true" />
              )}
            </div>
          </section>

          <section className="card order-3 p-4 sm:p-6" aria-labelledby="manual-title">
            <h2 id="manual-title" className="font-display text-h4 font-extrabold tracking-[-0.02em]">
              Ingreso manual
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Si la pantalla está rota o el QR está dañado, escribe el código de la entrada.
            </p>
            <form onSubmit={handleManualSubmit} className="mt-4 flex items-end gap-2">
              <TextField
                label="Código de la entrada"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                placeholder="EY-100-001"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="flex-1 [&_input]:font-mono [&_input]:uppercase"
              />
              <button type="submit" disabled={!manualCode.trim() || isProcessing} className="btn-primary shrink-0">
                {isProcessing ? <Spinner /> : <Search className="h-4 w-4" aria-hidden="true" />}
                Verificar
              </button>
            </form>
          </section>
        </div>

      </div>
    </div>
  );
};

export default CheckinScannerPage;
