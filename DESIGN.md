---
name: EntradasYa
description: Venta de entradas y control de acceso para cualquier evento, con la energía de la noche del show.
colors:
  stage-red: "#D93216"
  stage-red-deep: "#B9270E"
  stage-red-soft: "#FFE8E1"
  spotlight: "#FFC83D"
  spotlight-soft: "#FFF4D6"
  ink: "#16141B"
  ink-muted: "#5D5A66"
  canvas: "#F3F4F6"
  surface: "#FFFFFF"
  line: "#E3E4E8"
  success: "#0E8A5F"
  success-soft: "#DDF5EA"
  warning: "#B45309"
  warning-soft: "#FFF1D6"
  danger: "#C81E1E"
  danger-soft: "#FDE4E4"
  sold-out: "#55525C"
  sold-out-soft: "#ECECEF"
typography:
  display-xl:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "4.75rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  display-sm:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  h1:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  h2:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  h3:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  h4:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.2
  micro:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.06em"
  code:
    fontFamily: "JetBrains Mono, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "10px"
  md: "16px"
  lg: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  section: "56px"
components:
  button-primary:
    backgroundColor: "{colors.stage-red}"
    textColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: "46px"
    padding: "0 22px"
  button-primary-hover:
    backgroundColor: "{colors.stage-red-deep}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: "46px"
    padding: "0 22px"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: "46px"
    padding: "0 22px"
  card-event:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
  chip-featured:
    backgroundColor: "{colors.stage-red}"
    textColor: "{colors.surface}"
    rounded: "{rounded.full}"
    height: "30px"
    padding: "0 12px"
  chip-low-stock:
    backgroundColor: "{colors.spotlight}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    height: "30px"
    padding: "0 12px"
  chip-sold-out:
    backgroundColor: "{colors.sold-out-soft}"
    textColor: "{colors.sold-out}"
    rounded: "{rounded.full}"
    height: "30px"
    padding: "0 12px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    height: "46px"
    padding: "0 16px"
  search-pill:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.full}"
    height: "46px"
    padding: "0 18px"
---

# Design System: EntradasYa

## Overview

**Creative North Star: "Esta noche hay plan"**

EntradasYa debe sentirse como abrir la app para decidir a qué salir: la fotografía
del evento manda, el color aparece como la luz de un escenario y todo lo demás es
una superficie clara, ordenada y confiable. Es un marketplace moderno y familiar
(referente de calidad: Fever), no un mundo temático: la energía viene de las fotos,
de los títulos grandes y de un rojo escenario usado con intención, nunca de
decoración.

La misma interfaz atiende tres trabajos. En la **cartelera y el detalle** (modo
*Persuade*) las fotos son grandes, los títulos tienen carácter y el color ocupa
zonas completas. En **checkout, órdenes, organizador y portero** (modo *Operate*) la
energía se contiene: el rojo queda para la acción principal y los estados, la
información se escanea rápido y nada compite con el dinero ni con la validación.

Todo es claro, incluido el escáner del portero. Rechazos confirmados: degradados
violeta, glassmorphism generalizado, badges que laten, hero centrado por defecto,
estética retro o temática (marquesinas, carteles fluorescentes) y fondos oscuros
que esconden las tarjetas.

**Key Characteristics:**
- Fotografía de evento a sangre como protagonista, con velo oscuro solo donde hay texto encima.
- Tarjetas blancas que **se despegan** del lienzo gris por sombra y contraste.
- Un rojo escenario para comprar y destacar; un amarillo foco para la urgencia.
- Títulos en Bricolage Grotesque con tracking negativo; UI en Geist.
- Formas redondeadas generosas: botones píldora, tarjetas de 16px, destacados de 28px.

## Colors

Lienzo gris frío y superficies blancas, tinta casi negra, y dos luces: rojo escenario
y amarillo foco.

### Primary
- **Rojo escenario** (#D93216): botón de compra, chip «Destacado», enlaces activos,
  barras de «se están agotando» y la franja de organizadores. Cumple 4.7:1 con texto
  blanco.
- **Rojo escenario profundo** (#B9270E): hover y presionado del botón principal.
- **Rojo escenario suave** (#FFE8E1): fondo de botones-ícono secundarios (la flecha
  de las tarjetas) y selección.

### Secondary
- **Amarillo foco** (#FFC83D): urgencia comercial («Pocos cupos», «Quedan pocos
  cupos»), siempre con texto en tinta. Nunca como fondo de grandes zonas.
- **Amarillo foco suave** (#FFF4D6): avisos informativos suaves.

### Neutral
- **Tinta** (#16141B): texto principal, botón oscuro, íconos.
- **Tinta atenuada** (#5D5A66): metadatos (recinto, fecha secundaria, ayudas).
- **Lienzo** (#F3F4F6): fondo de la página y de la píldora de búsqueda.
- **Superficie** (#FFFFFF): tarjetas, navbar, formularios, paneles.
- **Línea** (#E3E4E8): bordes de navbar, inputs y divisores.

### Estados
- **Éxito** (#0E8A5F / #DDF5EA): orden pagada, entrada válida, check-in aceptado.
- **Advertencia** (#B45309 / #FFF1D6): borrador, pendiente, entrada ya usada.
- **Error** (#C81E1E / #FDE4E4): pago rechazado, entrada inválida, validación de formulario.
- **Agotado** (#55525C / #ECECEF): sectores y eventos sin cupos; la foto pasa a escala de grises.

### Named Rules
**The Stage Light Rule.** El rojo escenario marca la acción o el destacado más
importante de la vista; si aparece en más de una acción por bloque, sobra.
**The Urgency Is Yellow Rule.** La escasez («pocos cupos») es amarilla; el rojo nunca
se usa para urgencia comercial, porque compite con la compra y se confunde con error.

## Typography

**Display Font:** Bricolage Grotesque (fallback system-ui). Grotesca moderna con
carácter, para títulos de evento, encabezados de sección y precios.
**Body Font:** Geist (fallback system-ui). Neutra y muy legible para UI, formularios y
datos.
**Mono:** JetBrains Mono, solo para códigos de entrada y de orden (`EY-100-001`).

### Hierarchy
Escala de 11 pasos, disponible como clases de Tailwind (`text-display-xl` … `text-micro`):
- **display-xl** (76px): título del evento destacado en escritorio.
- **display** (60px): título del detalle de evento y resultado del escáner.
- **display-sm** (44px): destacado en móvil, franja de organizadores, panel de acceso.
- **h1** (40px): títulos de página en escritorio.
- **h2** (32px): títulos de página en móvil y de sección en escritorio.
- **h3** (26px): títulos de sección en móvil, precios destacados.
- **h4** (22px): títulos de tarjetas y bloques, día de la etiqueta de fecha.
- **title** (Geist 700, 17px): título en tarjetas (máx. 2 líneas).
- **body** (Geist 400, 15px, máx. 65ch): texto corrido y UI.
- **label** (Geist 700, 13px): chips, metadatos, «Desde».
- **micro** (Geist 700, 11px, +0.06em): solo el mes de la etiqueta de fecha.

## Layout

Contenedor centrado de 1312px máx. con 24px de margen lateral (16px en móvil). El
ritmo vertical entre secciones es de 56px (40px en móvil). La cartelera se compone
de: destacado grande (540px de alto en desktop) → fila deslizable de próximos
eventos (tarjetas verticales de 244px, la última cortada para invitar al scroll) →
grupos derivables («Se están agotando») → franja de organizadores. Las vistas
*Operate* usan columnas de formulario de 640px máx. y un resumen lateral fijo en
checkout. Breakpoints de Tailwind (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).

## Elevation & Depth

Las tarjetas se separan del lienzo con sombra en dos capas y contraste blanco sobre
gris; no se usan bordes oscuros ni fondos oscuros para dar profundidad.

**Shadow Vocabulary:**
- **raised** (`0 1px 2px rgba(22,20,27,.06), 0 4px 14px rgba(22,20,27,.06)`): tarjetas, paneles, botones flotantes.
- **lifted** (`0 2px 4px rgba(22,20,27,.06), 0 16px 40px rgba(22,20,27,.12)`): hover de tarjetas, destacado, menús y modales.

### Named Rules
**The Lift Rule.** Toda tarjeta interactiva sube 4px y pasa de *raised* a *lifted* al
hover (200ms, ease-out); con `prefers-reduced-motion` solo cambia la sombra.

## Shapes

Redondeo generoso y consistente: 10px en inputs y miniaturas, 16px en tarjetas,
28px en el destacado y la franja de organizadores, píldora completa en botones,
chips y búsqueda. Las fotos se recortan al radio de su contenedor.

## Components

### Buttons
Píldoras de 46px de alto, texto Geist 700 15px, escala 0.97 al presionar.
- **Primario:** rojo escenario con texto blanco; hover rojo profundo. Una por bloque.
- **Secundario:** blanco con texto tinta (sobre fotos o lienzo) y borde línea sobre superficie blanca.
- **Oscuro:** tinta con texto blanco, para acciones dentro de zonas rojas.
- **Foco:** anillo de 2px rojo escenario con 2px de separación. **Deshabilitado:** 40% de opacidad, sin sombra.

### Chips
Píldoras de 30px, Label 13px: *Destacado* (rojo), *Pocos cupos* (amarillo + tinta),
*Agotado* (gris), estados de orden y de evento con sus pares de color suave.

### Event Card (vertical)
Superficie blanca, radio 16px, sombra *raised*. Foto 4:5 arriba con la **etiqueta de
fecha** (blanca, día en Bricolage 22px y mes en rojo 11px) arriba a la izquierda y el
chip de disponibilidad arriba a la derecha. Debajo: título (2 líneas), recinto en
tinta atenuada y pie con «Desde / precio» y botón-ícono flecha sobre rojo suave.
Agotado: foto en escala de grises y precio reemplazado por «Agotadas».

### Featured Hero
Foto a sangre en contenedor de 28px con velo de tinta desde la izquierda (de 86% a 0%),
chips, título Display, fecha y recinto, precio y dos botones. Miniaturas de los
siguientes destacados abajo a la derecha (la activa sube 6px con borde blanco). En
móvil el velo va de abajo hacia arriba y las miniaturas se ocultan.

### Inputs
Superficie blanca, borde línea, radio 10px, 46px de alto, label visible arriba. Foco:
borde rojo escenario + anillo suave. Error: borde y mensaje en rojo error.

### Navigation
Navbar blanca fija de 72px con borde inferior línea: logotipo (marca de boleto rojo
girada -8° + «entradasya» en Bricolage 800), búsqueda píldora al centro y acciones a
la derecha. Enlace activo en tinta con subrayado rojo. En móvil: 60px y menú.

### Signature: «Se están agotando»
Fila horizontal con miniatura, título, fecha · recinto, barra de vendido en rojo
escenario y «Quedan N entradas». Solo eventos con 30 % o menos de cupos
(`total_available / total_capacity`, `LOW_STOCK_RATIO` en `src/lib/events.ts`). El mismo umbral activa el chip «Pocos cupos».

## Do's and Don'ts

### Do:
- **Do** dejar que la foto del evento lidere la cartelera y el detalle.
- **Do** usar tarjetas blancas con sombra *raised* sobre el lienzo #F3F4F6.
- **Do** reservar el rojo escenario (#D93216) para la acción principal y el destacado.
- **Do** expresar escasez en amarillo foco (#FFC83D) con texto tinta.
- **Do** derivar agrupaciones de datos reales (fecha, cupos) y formatear precios con separador de miles (`BOB 26.000`).
- **Do** usar los tokens de `tailwind.config.js` en lugar de hex sueltos en JSX.

### Don't:
- **Don't** usar fondos oscuros, degradados violeta, glassmorphism ni badges que laten.
- **Don't** inventar categorías, filtros o cifras que el modelo `Event` no tiene.
- **Don't** usar rojo para urgencia comercial ni más de una acción roja por bloque.
- **Don't** centrar el hero por defecto ni volver a estéticas retro o temáticas.
- **Don't** usar `text-white` ni colores `slate-*`/`emerald-*` directos fuera de texto sobre foto.
