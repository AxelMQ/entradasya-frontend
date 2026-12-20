/**
 * @mock-only — Barra flotante para cambiar de rol y escenario en modo mock.
 * Se monta en un root propio (fuera de <App/>), asi que no afecta al layout.
 * Ocultar para capturas: `?toolbar=off`.
 */
import { useState } from 'react';
import type { UserRole } from '../types';
import { loginAs } from './browser';
import { SCENARIOS, Scenario, getScenario, setScenario } from './scenario';

const ROLES: { role: UserRole | 'guest'; label: string; home: string }[] = [
  { role: 'guest', label: 'Visitante', home: '/' },
  { role: 'cliente', label: 'Cliente', home: '/my-orders' },
  { role: 'organizador', label: 'Organizador', home: '/organizer/events' },
  { role: 'portero', label: 'Portero', home: '/checkin' },
];

const currentRole = (): string => {
  try {
    return JSON.parse(localStorage.getItem('entradasya_user') ?? 'null')?.role ?? 'guest';
  } catch {
    return 'guest';
  }
};

export default function DevToolbar() {
  const [open, setOpen] = useState(false);
  if (localStorage.getItem('entradasya_mock_toolbar') === 'off') return null;

  const role = currentRole();
  const scenario = getScenario();

  const switchRole = (r: UserRole | 'guest', home: string) => {
    loginAs(r);
    window.location.assign(home);
  };

  const switchScenario = (s: Scenario) => {
    setScenario(s);
    window.location.reload();
  };

  const btn = 'px-2 py-1 rounded text-[11px] font-medium border transition-colors';
  const active = 'bg-indigo-600 border-indigo-500 text-white';
  const idle = 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500';

  return (
    <div
      data-mock-toolbar
      style={{ position: 'fixed', left: 12, bottom: 12, zIndex: 2147483647, fontFamily: 'ui-monospace, monospace' }}
    >
      {open ? (
        <div className="w-64 rounded-lg border border-amber-500/60 bg-slate-950/95 p-3 text-slate-200 shadow-2xl backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Mock API</span>
            <button onClick={() => setOpen(false)} className="text-xs text-slate-400 hover:text-white" aria-label="Cerrar">
              ✕
            </button>
          </div>
          <p className="mb-1 text-[10px] uppercase text-slate-500">Rol</p>
          <div className="mb-3 flex flex-wrap gap-1">
            {ROLES.map((r) => (
              <button key={r.role} onClick={() => switchRole(r.role, r.home)} className={`${btn} ${role === r.role ? active : idle}`}>
                {r.label}
              </button>
            ))}
          </div>
          <p className="mb-1 text-[10px] uppercase text-slate-500">Escenario</p>
          <div className="flex flex-wrap gap-1">
            {SCENARIOS.map((s) => (
              <button key={s} onClick={() => switchScenario(s)} className={`${btn} ${scenario === s ? active : idle}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="rounded-full border border-amber-500/60 bg-slate-950/90 px-3 py-1 text-[11px] font-bold text-amber-400 shadow-lg"
        >
          MOCK · {role} · {scenario}
        </button>
      )}
    </div>
  );
}
