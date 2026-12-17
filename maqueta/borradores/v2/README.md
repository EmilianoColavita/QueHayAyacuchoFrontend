# Maqueta HTML — Que hay Ayacucho · borrador v2

> **Borrador en curso.** Arrancó como copia exacta de la [v1](../../v1/) (tag git `maqueta-v1`). Acá se hacen los
> cambios nuevos del rediseño del Home; la v1 no se toca. Ver [`maqueta/README.md`](../../README.md).

## Qué cambió respecto de la v1

| # | Cambio | Dónde |
| --- | --- | --- |
| 1 | **Búsqueda predictiva** en el buscador del hero: sugiere eventos próximos y lugares desde 2 letras (sin distinguir tildes ni mayúsculas), máximo 6 + «Ver todos los resultados» en la agenda, mensaje cuando no hay resultados. Combobox ARIA 1.2 (`aria-expanded`, `aria-activedescendant`, `role="listbox"`), con ↓/↑, Enter, Escape y Tab, y un `role="status"` que anuncia la cantidad. | `index.html`, `assets/home.js`, `assets/home.css` |
| 2 | **Barra superior**: Agenda y Lugares van pegados al logo (con un separador fino) y la lupa + «Publicá tu evento» quedan agrupadas a la derecha. La página actual se marca con un punto terracota. Vale para todas las pantallas. | `assets/maqueta.js` (`QH.header`), `assets/estilos.css` |
| 3 | Sin el atajo **«Gratis»** en el hero (quedan Hoy, Este finde y Este mes). El filtro sigue en la agenda. | `index.html` |
| 4 | **Categorías con foto**: tarjetas verticales con imagen, ícono, nombre y cantidad de próximos eventos. Zoom y velo de color al pasar el mouse o con foco, y entrada escalonada al hacer scroll. Carrusel con scroll snap en el celular, 3 columnas en tablet y 6 en escritorio. Sin animaciones con `prefers-reduced-motion`. | `index.html`, `assets/home.css`, `assets/img/categorias/` |
| 5 | **Hero**: el título, el buscador y los atajos van en un bloque angosto a la izquierda con un degradé suave de izquierda a derecha, así el video se ve limpio del centro a la derecha. En el celular el bloque queda abajo y el degradé sólo oscurece la mitad inferior. | `assets/home.css` |

Capturas de antes (v1) y después (v2), en escritorio (1440 px) y celular (390 px): [`capturas/`](capturas/).

Maqueta estática y navegable del front. Es la **referencia visual** para las etapas 3 a 6 del roadmap.
No es código de producción: el front real se arma en Next.js con los componentes y los tokens de Tailwind.

**Cómo verla:** abrí `maqueta/borradores/v2/index.html` con doble clic (o la portada `maqueta/index.html`). No necesita servidor ni `npm`, pero sí internet,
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
- Las tarjetas de categorías no cambian: el nombre en blanco va sobre la foto con un degradé oscuro, y el círculo terracota
  del ícono es un gráfico (pide 3:1, y el blanco sobre `#E8622C` da 3,38:1).

Capturas: `capturas/antes-contraste-v2-home-*.jpg`, `capturas/despues-contraste-v2-home-*.jpg` y el recorte
`capturas/comparacion-contraste-boton-publicar.jpg` (arriba antes, abajo después).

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
| Fotos de las categorías (Home) | `assets/img/categorias/<slug>.webp` | 640×800, WebP calidad ~70, de 15 a 90 KB cada una (≈265 KB las seis). Descargadas de Unsplash y recortadas a 4:5. **Licencia [Unsplash](https://unsplash.com/license)**: uso libre, comercial incluido, sin atribución obligatoria (no se pueden vender sueltas ni armar un servicio de fotos con ellas). Fuentes abajo. |

### Fuentes de las fotos de categorías

Todas de Unsplash (licencia Unsplash). Son las mismas fotos que ya usaban los datos de ejemplo, ahora guardadas en el repo
para no depender de enlaces externos en caliente.

| Archivo | Foto original |
| --- | --- |
| `musica.webp` | `https://images.unsplash.com/photo-1501386761578-eac5c94b800a` |
| `teatro.webp` | `https://images.unsplash.com/photo-1503095396549-807759245b35` |
| `ferias.webp` | `https://images.unsplash.com/photo-1488459716781-31db52582fe9` |
| `deportes.webp` | `https://images.unsplash.com/photo-1574629810360-7efbbe195018` |
| `infantil.webp` | `https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9` |
| `gastronomia.webp` | `https://images.unsplash.com/photo-1414235077428-338989a2e8c0` |
