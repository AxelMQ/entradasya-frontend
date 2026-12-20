# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tres roles con trabajos distintos dentro de la misma SPA:

- **Cliente**: público general de Latinoamérica que busca un evento (concierto,
  festival, teatro, stand-up, música clásica…), elige sector, paga y guarda sus
  entradas con QR. Navega sobre todo desde el móvil.
- **Organizador**: crea y publica eventos, configura sectores (precio y cupos), los
  edita o cancela y sigue las ventas y los ingresos.
- **Portero**: en la puerta del recinto valida entradas escaneando el QR con la
  cámara del teléfono o escribiendo el código a mano. Trabaja de pie, con prisa y
  con filas, a menudo con poca luz o al aire libre, y necesita entender el resultado
  de un vistazo.

## Product Purpose

Plataforma de venta de entradas y control de acceso para cualquier tipo de evento.
El éxito es que el cliente compre en pocos pasos y con confianza, que el organizador
publique y siga sus ventas sin ayuda, y que el portero valide sin dudas ni errores.

## Positioning

**Todo en uno**: venta y control de acceso en la misma plataforma. El organizador
crea el evento, vende y valida en la puerta sin herramientas externas; la entrada que
compra el cliente es la misma que escanea el portero.

## Operating Context

- Cliente: cartelera → detalle del evento por sectores → checkout con tarjeta →
  confirmación → «Mis órdenes» y «Mis entradas» (descarga de PDF con QR).
- Organizador: panel de eventos (publicado / borrador / cancelado), formulario de
  creación y edición, estadísticas de ventas por evento.
- Portero: escáner QR con cámara (`html5-qrcode`) o ingreso manual del código; el
  resultado puede ser aceptado, ya usado, de otro evento o inválido.
- Proyecto académico/portafolio: arquitectura de microservicios (auth, events,
  orders, tickets, checkin) con pipeline DevSecOps. Todavía no tiene usuarios reales.

## Capabilities and Constraints

- React 18 + Vite + TypeScript + Tailwind 3 + React Router 6; servido con Nginx.
- La UI se diseña contra el modo mock (MSW, `src/mocks/`). No se modifican los
  contratos de `src/api/` ni de `src/types/` por razones de diseño.
- Los eventos traen imagen (`image_url`, 16:9), fecha, recinto y sectores con precio
  y cupos; puede haber sectores agotados, pocos cupos y títulos muy largos.
- Terminología: evento, sector, orden, entrada, check-in, cartelera, organizador,
  portero.
- Acceso por rol (confirmado 2026-12-19): solo visitantes y clientes ven la cartelera
  y el detalle de compra. El organizador trabaja en «Mis eventos» y el portero en
  «Control de puerta»; si abren la cartelera se redirigen a su panel
  (`src/lib/navigation.ts`, `BrowseGuard`).
- Decisión abierta: moneda y formato regional definitivos (hoy las fechas usan
  `es-ES` y los datos de prueba usan recintos de Santiago).

## Brand Commitments

- Nombre: **EntradasYa**. Ícono actual: boleto (lucide `Ticket`).
- Voz: español neutro para Latinoamérica, sin modismos locales; directa y cercana.
- Personalidad: vibrante y festiva, con la energía de la noche del evento. En las
  tareas operativas (pagar, administrar, validar) esa energía se contiene a favor de
  la claridad.
- Restricciones de identidad confirmadas: tema claro en toda la plataforma (incluido
  el portero) y nada de look de plantilla IA (degradados violeta, glassmorphism
  generalizado, badges que laten, todo centrado).
- Preferencia confirmada (2026-12-19): estética **moderna y familiar de marketplace
  de eventos**, no mundos temáticos ni retro (se descartaron «marquesina» y «cartel
  chicha» por anticuados). Referente de calidad: **Fever** (fotos inmersivas, mucho
  color, «un plan para salir»). La cartelera debe sentirse de muchos tipos de evento
  (conciertos, festivales, ferias, teatro…), con un destacado grande y una fila
  deslizable de próximos eventos.
- El modelo `Event` no tiene categoría: la variedad se comunica con fotografía,
  composición y agrupaciones derivables (fecha, disponibilidad), nunca con filtros
  por categoría inventados.

## Evidence on Hand

- Datos de ejemplo en `src/mocks/data.ts` (eventos, sectores, órdenes, entradas,
  estadísticas) con imágenes de relleno de picsum. No son eventos reales.
- No hay testimonios, cifras de ventas, prensa ni logos de partners: no inventarlos.

## Product Principles

1. **La entrada es el producto**: la compra culmina en un objeto claro y confiable
   (la entrada con QR) que el portero reconoce al instante.
2. **El evento vende, la interfaz acompaña**: en la cartelera protagonizan las
   imágenes y la información del evento (fecha, lugar, disponibilidad).
3. **Cero dudas en el dinero y en la puerta**: el checkout y el check-in priorizan
   claridad de estados, errores y confirmaciones por encima de lo decorativo.
4. **Un solo sistema para tres roles**: cliente, organizador y portero comparten
   lenguaje y componentes, con densidad ajustada a cada trabajo.

## Accessibility & Inclusion

Sin estándar formal comprometido; se aplican buenas prácticas: contraste legible,
foco visible, navegación por teclado, labels en formularios y respeto de
`prefers-reduced-motion`.
