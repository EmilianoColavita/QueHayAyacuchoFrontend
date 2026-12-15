# Maqueta HTML — Que hay Ayacucho · borrador v2

> **Borrador en curso.** Arrancó como copia exacta de la [v1](../../v1/) (tag git `maqueta-v1`). Acá se hacen los
> cambios nuevos del rediseño del Home; la v1 no se toca. Ver [`maqueta/README.md`](../../README.md).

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

## Dependencias externas (por CDN, sólo para la maqueta)

| Qué | De dónde | Versión |
| --- | --- | --- |
| Fraunces y Outfit | Google Fonts | — |
| Íconos lucide (UMD) | unpkg.com/lucide | 0.469.0 |
| Fotos de ejemplo | images.unsplash.com | — |
| Mapa (ficha de evento y lugar) | Embed de OpenStreetMap | — |

## Assets locales

| Qué | Archivo | Notas |
| --- | --- | --- |
| Video de fondo del hero (Home) | `../../v1/assets/video/hero-ayacucho.mp4` | **Compartido con la v1** (no se duplica). Generado con IA (centro de Ayacucho). H.264 1280×720, ~20 s en loop ping-pong (ida y vuelta, sin costura), sin audio, ~6,9 MB. Se reproduce `muted`/`loop`/`playsinline`, con la foto del hero como `poster` y respaldo. Con `prefers-reduced-motion` no se reproduce y queda la foto. |
