# Modo mock (`npm run dev:mock`)

API simulada en el navegador con [MSW](https://mswjs.io) para ver y rediseñar
todas las vistas **sin backend**. Los componentes y `src/api/` no se modifican:
MSW intercepta las peticiones de axios a nivel de red.

Todo lo relacionado está marcado con `@mock-only`.

## Uso

```bash
npm run dev:mock        # http://localhost:3000, API simulada
```

| Parámetro URL | Efecto |
| :--- | :--- |
| `?as=cliente` / `organizador` / `portero` / `guest` | Inicia o cierra sesión al instante con ese rol |
| `?mock=default` / `empty` / `error` / `slow` | Fuerza un escenario de datos (persiste en localStorage) |
| `?toolbar=off` / `on` | Oculta/muestra la DevToolbar (útil para capturas) |

Se pueden combinar: `/my-orders?as=cliente&mock=empty&toolbar=off`.

## Datos de prueba

| Caso | Cómo provocarlo |
| :--- | :--- |
| Login con rol | Email que contenga `org` → organizador, `port` → portero, otro → cliente. Cualquier contraseña |
| Login fallido | Contraseña `error` |
| Registro con email duplicado | Email que contenga `existe` |
| Pago rechazado | Tarjeta que empiece o termine en `0000` |
| Sector agotado | `Los Bunkers` → sector `VIP Front Stage` |
| Pocos cupos | `Los Bunkers` → `Platea Baja`; `Stand-up` → `Platea` |
| Título muy largo | Evento `evt-5` |
| Borrador / cancelado (organizador) | `evt-6` / `evt-7` |
| Check-in aceptado | Código `EY-100-001` o `EY-100-002` (evento Los Bunkers) |
| Check-in ya usado | Repetir un código aceptado, o cualquier código con `USED` |
| Check-in otro evento | `EY-102-001` en Los Bunkers, o cualquier código con `OTHER` |
| Check-in inválido | Cualquier otro código |

El estado vive en memoria: crear eventos y comprar funciona hasta recargar la página.

## Archivos

- `data.ts` — fixtures y estado en memoria
- `handlers.ts` — endpoints simulados (auth, events, orders, tickets, checkin)
- `scenario.ts` — escenarios `default | empty | error | slow`
- `browser.ts` — arranque del worker y parámetros de URL
- `DevToolbar.tsx` — selector flotante de rol/escenario
- Fuera de esta carpeta: bloque `@mock-only` en `src/main.tsx`, `.env.mock`,
  `public/mockServiceWorker.js`, plugin `stripMockWorker` en `vite.config.ts`,
  script `dev:mock` y campo `msw` en `package.json`.

## Producción

`VITE_MOCKS` solo existe en `.env.mock`, así que en `npm run build` el `import()`
de `src/mocks` es código muerto y Vite lo elimina; `mockServiceWorker.js` se borra
de `dist/`. Comprobación: `grep -rl "mock-token" dist` no debe devolver nada.

## Mantener sincronizado

Si un endpoint o un tipo de `src/types` cambia en el backend, actualiza
`handlers.ts` / `data.ts` en el mismo PR. Si algún día se quiere retirar el modo
mock, basta con borrar los elementos listados en "Archivos".
