# Surface brief: Cartelera (`/`)

Modo: **Persuade**. Rol: guest / cliente. Boceto aprobado:
`.impeccable/mocks/decision/canon-v2.html` (desktop y móvil, 2026-12-19).

## Direction contract

- **THESIS:** La cartelera es «el plan de esta noche»: un marketplace moderno donde la
  foto del evento manda y el color actúa como luz de escenario. Rechaza la
  ticketera oscura con índigo y la grilla plana de tarjetas iguales.
- **OWN-WORLD:** Lienzo gris frío #F3F4F6, tarjetas blancas con sombra en dos capas,
  rojo escenario #D93216 para comprar y destacar, amarillo foco #FFC83D para la
  escasez, Bricolage Grotesque en títulos y Geist en UI, píldoras y radios de 16/28px.
- **STORY:** La persona ve un evento destacado que quiere, entiende la variedad
  (conciertos, festivales, teatro, stand-up, clásica) al recorrer la fila de próximos,
  detecta lo que se agota y compra; quien organiza descubre que puede vender y validar
  en el mismo sistema.
- **FIRST VIEWPORT:** Navbar blanca de 72px con búsqueda píldora; debajo, destacado de
  540px a todo el contenedor con foto a sangre, velo desde la izquierda, chips,
  título Display de 76px, fecha · recinto, «Desde BOB» y botón «Comprar entradas»
  abajo a la izquierda; miniaturas de los siguientes destacados abajo a la derecha. El
  inicio de la fila «Próximos eventos» asoma en el pliegue.
- **FORM:** Canon de la categoría elegido por el usuario («Lo de siempre», mejorado con
  Fever como referente); seed: none (pinned) — «la última opción Cartelera de eventos
  estaba más o menos bien… mejora el diseño», con «Destacado grande + carrusel».
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Datos y restricciones

- Destacados: eventos publicados con fecha futura (los primeros por fecha); no hay
  campo «destacado» en el modelo, así que no se inventa uno.
- «Se están agotando»: `total_available / total_capacity <= 0.3` (`LOW_STOCK_RATIO`).
- Sin filtros por categoría (el modelo no la tiene).
- Imágenes del mock: reemplazar picsum por fotos de eventos (Unsplash) en
  `src/mocks/data.ts`; son material de demostración, no reales.
