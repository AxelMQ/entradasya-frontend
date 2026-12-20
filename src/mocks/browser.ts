/**
 * @mock-only — Arranque del modo mock. Solo se importa dinamicamente desde
 * main.tsx cuando VITE_MOCKS === 'true', por lo que Vite lo elimina del build
 * de produccion.
 *
 * Parametros de URL soportados (en cualquier ruta):
 *   ?as=cliente|organizador|portero|guest   inicia/cierra sesion al instante
 *   ?mock=default|empty|error|slow          fuerza un escenario de datos
 *   ?toolbar=off|on                         oculta/muestra la DevToolbar
 */
import { setupWorker } from 'msw/browser';
import type { UserRole } from '../types';
import { MOCK_USERS, tokenForRole } from './data';
import { handlers } from './handlers';
import { syncScenarioFromUrl } from './scenario';

const SESSION_KEYS = ['entradasya_token', 'entradasya_user', 'token', 'user'];

export const loginAs = (role: UserRole | 'guest') => {
  SESSION_KEYS.forEach((k) => localStorage.removeItem(k));
  if (role === 'guest') return;
  const token = tokenForRole(role);
  const user = JSON.stringify(MOCK_USERS[role]);
  localStorage.setItem('entradasya_token', token);
  localStorage.setItem('entradasya_user', user);
  localStorage.setItem('token', token);
  localStorage.setItem('user', user);
};

const syncSessionFromUrl = () => {
  const as = new URLSearchParams(window.location.search).get('as');
  if (as && ['cliente', 'organizador', 'portero', 'guest'].includes(as)) {
    loginAs(as as UserRole | 'guest');
  }
};

const syncToolbarFromUrl = () => {
  const t = new URLSearchParams(window.location.search).get('toolbar');
  if (t === 'off' || t === 'on') localStorage.setItem('entradasya_mock_toolbar', t);
};

export async function startMocks() {
  syncScenarioFromUrl();
  syncSessionFromUrl();
  syncToolbarFromUrl();

  const worker = setupWorker(...handlers);
  await worker.start({
    // Solo avisa por peticiones a la API sin handler; ignora assets de Vite.
    onUnhandledRequest(request, print) {
      if (new URL(request.url).pathname.startsWith('/api/')) print.warning();
    },
    quiet: true,
  });
  console.info('%c[MSW] Modo mock activo — API simulada', 'color:#818CF8;font-weight:bold');
}
