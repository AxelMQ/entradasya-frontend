/**
 * @mock-only — Escenarios para forzar estados de UI sin tocar componentes.
 *
 *   default  datos realistas, latencia ~300ms
 *   empty    listas vacias (cartelera, ordenes, eventos del organizador...)
 *   error    todas las peticiones de datos responden 500
 *   slow     latencia de 3s para revisar skeletons / spinners
 *
 * Se activa con `?mock=<escenario>` en cualquier URL (queda guardado en
 * localStorage) o desde la DevToolbar. `?mock=default` lo restablece.
 */
export const SCENARIOS = ['default', 'empty', 'error', 'slow'] as const;
export type Scenario = (typeof SCENARIOS)[number];

const KEY = 'entradasya_mock_scenario';

export const getScenario = (): Scenario => {
  const v = localStorage.getItem(KEY) as Scenario | null;
  return v && SCENARIOS.includes(v) ? v : 'default';
};

export const setScenario = (s: Scenario) => localStorage.setItem(KEY, s);

/** Lee `?mock=` de la URL al arrancar. */
export const syncScenarioFromUrl = () => {
  const param = new URLSearchParams(window.location.search).get('mock') as Scenario | null;
  if (param && SCENARIOS.includes(param)) setScenario(param);
};

export const latency = () => (getScenario() === 'slow' ? 3000 : 300);
