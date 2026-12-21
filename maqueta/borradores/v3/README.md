# Maqueta HTML — Que hay Ayacucho · borrador v3

> **Borrador en curso.** Arrancó como copia exacta de la [v2](../v2/) (que a su vez sale de la [v1](../../v1/)).
> La v1 y la v2 no se tocan: así se pueden comparar las tres. Ver [`maqueta/README.md`](../../README.md).

## Qué cambió respecto de la v2 (tarjetas #17 a #24)

| # | Cambio | Dónde |
| --- | --- | --- |
| 1 | **Barra superior sin lupa**: la búsqueda vive en el hero del Home (y en la agenda). A la derecha queda sólo «Publicá tu evento» (en el celular, sólo el menú). Vale para todas las pantallas. | `assets/maqueta.js` (`QH.header`), `assets/estilos.css` |
| 2 | **Barra con ola en el Home** (referencia del dueño): un panel crema con grano a la izquierda (logo, Agenda y Lugares) cuyo borde de abajo baja en una ola suave y se abre hacia la derecha, donde la barra se funde con el video y queda «Publicá tu evento» sobre la imagen. Es un `::before` con una máscara SVG estirable. En el celular, el mismo panel más angosto (logo) y el menú sobre la foto. Apenas se hace scroll (y con el menú abierto) pasa a una barra crema entera; en las demás pantallas es siempre la barra entera. Agenda y Lugares van pegados al logo, sin separador. | `assets/maqueta.js` (`QH.headerSobreHero`), `assets/estilos.css` |
| 3 | **Hero a la derecha**: título, buscador y atajos van en un bloque a la derecha con el degradé de derecha a izquierda, así la catedral (a la izquierda del video) queda limpia. En el celular el bloque sigue abajo y el video se recorta hacia la izquierda (`object-position: 18%`) para que se vea la catedral. | `assets/home.css` |
| 4 | **Categorías sin «Infantil»** en el Home (quedan 5). La categoría sigue en los datos y en los filtros de la agenda. | `index.html` |
| 5 | **Categorías como la referencia del dueño**: el hero termina en una **ola crema** (mismo lenguaje que la barra) y debajo va una fila de **tarjetas en arco** (crema-200 con grano, ícono de línea verde arriba, nombre y cantidad abajo), todas del mismo tamaño, con un destello terracota a la izquierda. Al pasar el mouse se levantan con sombra; entrada escalonada. El título «Explorá por categoría» queda sólo para lectores de pantalla. Celular: scroll horizontal con scroll snap (unas 2,5 tarjetas a la vista). Sin movimiento con `prefers-reduced-motion`. Se borraron las fotos de `assets/img/categorias/` (siguen en la v2). | `index.html`, `assets/home.css` |
| 6 | **Fondos con textura** en vez de colores planos: grano fino de papel (ruido SVG `feTurbulence` en un data URI de ~0,5 KB, sin imágenes) en el fondo crema, la banda «Próximamente», la barra de WhatsApp, el menú del celular y los filtros de la agenda; el footer verde suma un patrón suave de puntos claros. El grano es siempre oscuro y oscurece como máximo un 6 %: el texto oscuro sigue en AA en el píxel más oscuro (por ejemplo, `--terracota-800` sobre `--crema-200` queda en 4,66:1) y el blanco sobre los fondos oscuros gana contraste. | `assets/estilos.css` (`--textura-*`), `assets/home.css`, `assets/agenda.css` |
| 7 | **Logo nuevo** (#24): el cartel antiguo «AYACUCHO» con «Que hay» y las sierras, en imagen con el fondo crema quitado (transparente). Dos versiones: `logo-fondo-claro` (original, para la barra crema) y `logo-fondo-oscuro` («Que hay» en crema y sierras aclaradas, para el footer verde, donde el verde no se leía). WebP de 320 y 640 px de ancho (1x y 2x/3x) + PNG de 640 px de respaldo, `alt="Que hay Ayacucho"`. La barra crece a 4,75 rem (celular) y 5,75 rem (escritorio) para que «AYACUCHO» se lea. | `assets/img/logo-*`, `assets/maqueta.js` (`QH.logo`), `assets/estilos.css` |

Capturas de la v2 y la v3 del Home en escritorio (1440 px) y celular (390 px), más la primera pantalla, la barra sólida y
un detalle de la textura: [`capturas/`](capturas/). Las capturas de la v1→v2 siguen en [`../v2/capturas/`](../v2/capturas/).

Maqueta estática y navegable del front. Es la **referencia visual** para las etapas 3 a 6 del roadmap.
No es código de producción: el front real se arma en Next.js con los componentes y los tokens de Tailwind.

**Cómo verla:** abrí `maqueta/borradores/v3/index.html` con doble clic (o la portada `maqueta/index.html`). No necesita servidor ni `npm`, pero sí internet,
porque las fuentes, los íconos y las fotos vienen de afuera.

## Pantallas

| Archivo | Pantalla | Estados que muestra (selector abajo a la derecha) |
| --- | --- | --- |
| `index.html` | Home | — |
| `agenda.html` | Agenda con filtros (`?cuando=hoy\|finde\|mes&categoria=&gratis=&q=`) | con resultados, vacío, cargando, error |
| `evento.html?slug=…` | Ficha de evento | próximo, ya pasó, hora a confirmar, sin imagen/lugar |
| `lugares.html` · `lugar.html?slug=…` | Lugares y detalle con próximos eventos | con eventos, sin eventos |
| `publicar.html` | Publicá tu evento | formulario, con errores, enviando, enviado |

## Convenciones (para quien suma una pantalla)

- Copiá `_plantilla.html`. Los estilos compartidos están en `assets/estilos.css` y el shell (header, footer,
  tarjetas, formato de fechas y precios) en `assets/maqueta.js`, expuesto como `window.QH`.
- **Lo propio de cada pantalla va en `assets/<pantalla>.css`.** `estilos.css`, `maqueta.js` y `datos.js` son
  compartidos: si te falta algo de ahí, anotalo en el reporte en lugar de cambiarlo.
- Colores, sombras y radios sólo con las variables de `:root` (`var(--bosque)`…). **Nada de hex sueltos.**
- Mobile-first: los estilos base son para el celular y se amplían con `@media (min-width: 640px | 900px | 1024px)`.
- Textos en español rioplatense, con voseo. Las fechas, en hora de Argentina, con los helpers de `QH`.
- Sin datos reales de personas. Los datos salen de `assets/datos.js`, que copia la semántica de `lib/api/mocks`.
- Accesibilidad: `alt` descriptivo, foco visible, `aria-label` en los botones que sólo tienen ícono y
  contraste suficiente sobre los degradés.
- Contrato: respetá los campos de `lib/api/types.ts` y los que pueden venir en `null` (`fechaFin`, `precio`,
  `imagenUrl`, `lugar`, `organizador`, `descripcion`, `linkEntradas`). Con `horaAConfirmar`, nunca se
  muestra «00:00».

## Contraste del terracota (pendiente de llevar al front)

El `#E8622C` no llega a AA con texto blanco (3,38:1), así que la maqueta suma dos tokens más oscuros.
**Cuando se baje al front, hay que agregarlos a `app/globals.css` como `--color-terracota-700` y `--color-terracota-800`.**

- `--terracota-700` (`#B8441A`): fondo de botones y etiquetas con texto blanco (5,41:1).
- `--terracota-800` (`#A83E17`): texto chico terracota sobre fondos claros (5,08:1 o más) y hover de los botones de 700.
- `--terracota` y `--terracota-600` quedan sólo para lo decorativo: destello, íconos, bordes, foco y cursivas de títulos grandes.
- En el banner del evento destacado, la línea en cursiva va en `--terracota-claro` (el terracota sobre `--bosque-900` da 3,71:1).
- v3, tarjetas de categorías: nombre en `--tinta` y cantidad en `--tinta-suave` sobre `--crema-200` con grano (AA);
  el ícono de línea es `--bosque`.

Capturas (de la v2): `../v2/capturas/antes-contraste-v2-home-*.jpg`, `../v2/capturas/despues-contraste-v2-home-*.jpg` y el recorte
`../v2/capturas/comparacion-contraste-boton-publicar.jpg` (arriba antes, abajo después).

## Dependencias externas (por CDN, sólo para la maqueta)

| Qué | De dónde | Versión |
| --- | --- | --- |
| Fraunces y Outfit | Google Fonts | — |
| Íconos lucide (UMD) | unpkg.com/lucide | 0.469.0 |
| Fotos de ejemplo (eventos, lugares, hero) | images.unsplash.com | — |
| Mapa (ficha de evento y lugar) | Embed de OpenStreetMap | — |

## Assets locales

| Qué | Archivo | Notas |
| --- | --- | --- |
| Video de fondo del hero (Home) | `../../v1/assets/video/hero-ayacucho.mp4` | **Compartido con la v1** (no se duplica). Generado con IA (centro de Ayacucho). H.264 1280×720, ~20 s en loop ping-pong (ida y vuelta, sin costura), sin audio, ~6,9 MB. Se reproduce `muted`/`loop`/`playsinline`, con la foto del hero como `poster` y respaldo. Con `prefers-reduced-motion` no se reproduce y queda la foto. |
| Logo (cartel) | `assets/img/logo-fondo-{claro,oscuro}-{320,640}.webp`, `…-640.png` | Fondo quitado por inundación desde los bordes (con los huecos de las letras de «Que hay» también) y bordes suavizados. 23 a 65 KB cada WebP, ~55 KB cada PNG (paleta de 256 colores). |
| Fotos de las categorías | — | **La v3 no las usa** (las categorías van con íconos de lucide). Siguen en `../v2/assets/img/categorias/` con sus fuentes y licencia. |
