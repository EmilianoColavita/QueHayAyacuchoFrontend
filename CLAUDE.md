# Que hay Ayacucho — Frontend

Web cultural de **Ayacucho (provincia de Buenos Aires, Argentina)**. Centraliza qué hay para hacer en la ciudad: eventos, shows, ferias, teatro, deportes, actividades infantiles, gastronomía y noticias culturales. Objetivo: que cualquier vecino entre y sepa qué hay **hoy, este finde o este mes**.

- **Público:** vecinos de Ayacucho. **Mobile-first**: la mayoría entra desde el celular, muchas veces por un link compartido en WhatsApp.
- **SEO es prioridad:** cada evento tiene que posicionar en Google (ej. "qué hacer en Ayacucho este sábado").
- **Contenido:** lo carga un admin, y también cualquier persona desde "Publicá tu evento" (queda pendiente hasta que se modera).
- **A futuro:** eventos destacados pagos, resumen semanal por WhatsApp, ingesta automática desde Instagram. La UI ya tiene que soportar la etiqueta **"Destacado"**.
- Todo el texto visible va en **español rioplatense** (voseo: "Publicá", "Sumate", "Recibí").

## Monorepo

```text
que-hay-ayacucho/
├── backend/    Spring Boot (se trabaja en otra sesión, no tocar desde acá)
├── frontend/   Next.js (este proyecto)
└── docs/mockup-home.png   Mockup de referencia de la home
```

## Stack

@AGENTS.md

- **Next.js 16.5** (App Router) con **React 19.3** y **TypeScript estricto**. Antes de usar una API de Next, consultá la documentación incluida en `node_modules/next/dist/docs/`: cambió mucho respecto a versiones anteriores.
- **Cache Components está activado** (`cacheComponents: true` y `partialPrefetching: true` en `next.config.ts`):
  - El "ISR" se hace con la directiva `"use cache"` y `cacheLife(...)`, **no** con `fetch(..., { next: { revalidate } })` ni con `export const revalidate`.
  - Valores como `new Date()` o `Math.random()` en Server Components tienen que estar dentro de un ámbito `"use cache"`, o después de `await io()` dentro de un `<Suspense>`.
  - `params` y `searchParams` son Promises.
- **Tailwind CSS** con los design tokens del proyecto.
- **Server Components por defecto.** Usá Client Components (`"use client"`) solo cuando haga falta interactividad: filtros, buscador, menú mobile, formularios.
- Fetch al backend **desde el servidor**, cacheado con una revalidación de unos 5 minutos en la home y la agenda.
- **next/image** para todas las imágenes, **next/font** para las fuentes.
- Librerías:
  - `date-fns` + `@date-fns/tz` para las fechas
  - `lucide-react` para los íconos
  - los íconos de marca (Instagram, WhatsApp) son SVG propios en `components/ui/BrandIcons.tsx`
- **SEO:** `generateMetadata` en cada página, Open Graph con la imagen del evento (para la vista previa en WhatsApp), JSON-LD `schema.org/Event` en la ficha de evento, `sitemap.xml` y `robots.txt` dinámicos (`app/sitemap.ts`, `app/robots.ts`).
- **Variables de entorno:**
  - `API_URL`: URL base del backend (solo servidor). Los endpoints cuelgan de `{API_URL}/api/v1`.
  - `NEXT_PUBLIC_SITE_URL`: URL pública del sitio (canonical, OG, sitemap).
  - `USE_MOCKS=true`: la capa `lib/api` devuelve datos de prueba en lugar de llamar al backend.
- Se desarrolla en **Windows**. Deploy en un **VPS con Dokploy**, con un Dockerfile y `output: "standalone"`.

## Diseño

Basado en `../docs/mockup-home.png`, pero con imágenes más grandes y protagonistas, al estilo de un sitio de turismo editorial.

- **Paleta:**
  - fondo crema `#FBF7F0`
  - verde oscuro principal `#1F4D3A`
  - naranja/terracota de acento `#E8622C`
  - texto casi negro
  - verde claro para "Gratis" y naranja claro para los precios
- **Tipografía (buscamos originalidad, que no parezca "otra web más"):**
  - **Fraunces**: títulos, logo y números destacados, con la clase `font-display`. Es una serif "blanda" con los ejes variables `SOFT` 100 y `WONK` 1, que le dan un aire editorial y cálido. La cursiva (`<em>`) se usa como acento, por ejemplo en naranja.
  - **Outfit**: texto, botones, chips y menú, con `font-sans`, que es el default. Sans geométrica redondeada, muy legible en mobile.
- **Logo:** wordmark "Que hay / Ayacucho" en Fraunces bold, en dos líneas, con un destello naranja en SVG ([components/layout/Logo.tsx](components/layout/Logo.tsx)).
- **Tokens de Tailwind v4:** se definen en `app/globals.css` con `@theme`, porque no hay `tailwind.config`.
  - Colores: `crema`, `crema-200`, `linea`, `bosque`, `bosque-900`, `bosque-claro`, `terracota`, `terracota-600`, `terracota-claro`, `tinta`, `tinta-suave`.
  - Formas: `rounded-card`, `shadow-card`, `shadow-card-hover`.
- **Componentes:**
  - tarjetas con bordes redondeados y sombra suave
  - chips de filtro tipo pastilla (el activo, en verde lleno)
  - badge de fecha arriba a la izquierda (`SÁB / 13 / DIC`)
  - etiqueta de precio ("Gratis" en verde claro, "$5.000" en naranja claro)
  - etiqueta "Destacado" naranja con estrella
  - títulos de sección con una línea fina y "Ver más →" en naranja
- **Diferencias con el mockup:**
  - Hero más alto (~70vh en desktop) con la foto a sangre.
  - Las tarjetas de "Este finde" son más grandes y verticales: la foto ocupa toda la tarjeta y el título y el lugar van en blanco sobre un degradé oscuro. En mobile son un carrusel horizontal con scroll snap.
  - El banner de la fiesta destacada va a todo el ancho.

### Home (de arriba hacia abajo)

1. **Header:** logo; menú con Agenda, Lugares y Noticias; botón naranja "Publicá tu evento"; ícono de búsqueda. En mobile, menú hamburguesa.
2. **Hero:** foto grande, título "¿Qué hacemos en Ayacucho?", buscador y chips Hoy / Este finde / Este mes / Gratis, que llevan a `/agenda` con el filtro aplicado.
3. **Categorías:** íconos en círculos (Música, Teatro, Ferias, Deportes, Infantil, Gastronomía).
4. **"Este finde":** tarjetas grandes de eventos y "Ver más →".
5. **Banner** del evento destacado.
6. **"Lugares":** tarjetas con foto y cantidad de próximos eventos.
7. **"Noticias":** 3 tarjetas horizontales con miniatura, título y fecha.
8. **Barra naranja:** "Recibí la agenda del finde por WhatsApp" con el botón "Sumate", y "¿Organizás un evento? Publicalo gratis".
9. **Footer** verde oscuro: logo, links, Instagram, "Hecho en Ayacucho ♥".

## Rutas

```text
app/
├── page.tsx                   Home
├── agenda/page.tsx            Filtros por query params: ?cuando=hoy|finde|mes&categoria=&gratis=&q=
├── eventos/[slug]/page.tsx    Ficha: foto grande, fecha/hora, lugar con mapa, precio, link de entradas,
│                              "Agregar al calendario" (.ics), "Compartir por WhatsApp"
├── lugares/page.tsx  ·  lugares/[slug]/page.tsx
├── noticias/page.tsx ·  noticias/[slug]/page.tsx
├── publicar/page.tsx          Formulario público con subida de imagen
└── admin/...                  Panel de moderación (más adelante)
```

## Contrato de API del backend (base `{API_URL}/api/v1`)

| Método | Endpoint | Respuesta |
| --- | --- | --- |
| GET | `/eventos?desde=&hasta=&categoria={slug}&gratis=&destacado=&q=&page=&size=` | `Pagina<EventoResumen>` |
| GET | `/eventos/{slug}` | `EventoDetalle` |
| POST | `/eventos/propuestas` (multipart: datos + imagen) | |
| GET | `/lugares` · `/lugares/{slug}` (incluye próximos eventos) | |
| GET | `/categorias` | |
| GET | `/noticias?page=&size=` · `/noticias/{slug}` | |
| POST | `/auth/login` → `{ token }` | (admin, más adelante) |

**Formas:**

```ts
EventoResumen = { id, slug, titulo, fechaInicio, fechaFin, precio, gratis, imagenUrl, destacado,
                  categoria: { slug, nombre, icono }, lugar: { slug, nombre } }
EventoDetalle = EventoResumen & { descripcion, linkEntradas,
                  lugar: { slug, nombre, direccion, latitud, longitud },
                  organizador: { nombre, instagram } }
Pagina<T>     = { content: T[], page, size, totalElements, totalPages }
```

- Los errores llegan como **ProblemDetail (RFC 7807)**.
- Las fechas vienen en **ISO-8601 con offset**. Se muestran siempre en la zona **`America/Argentina/Buenos_Aires`** y en **español**, nunca con la zona horaria del servidor o del navegador.

## Capa de datos: `lib/api/`

- Tipos TypeScript del contrato y funciones como `getEventos`, `getEvento`, `getLugares`, `getLugar`, `getCategorias`, `getNoticias`, `getNoticia` y `proponerEvento`.
- Con `USE_MOCKS=true`, devuelven datos de prueba realistas de Ayacucho (Teatro Español, Bar La Estación, Centro Cultural Municipal, Plaza San Martín, etc.), con fechas entre hoy y las próximas 4 semanas, calculadas de forma relativa a la fecha actual.
- Los componentes y las páginas **nunca** hacen `fetch` directo ni importan mocks: siempre pasan por `lib/api`. Cuando el backend esté listo, alcanza con cambiar la variable.

## Convenciones

- Nombres de dominio en español, igual que la API (`evento`, `lugar`, `fechaInicio`). El código de infraestructura puede ir en inglés.
- Mobile-first: los estilos base son para mobile y se amplían con `sm:`, `md:` y `lg:`.
- Los colores y la tipografía salen de los tokens de Tailwind; nada de hex sueltos en los componentes.
- Componentes en `components/`, agrupados por dominio (`components/eventos/`, `components/layout/`, `components/ui/`).
- Las imágenes externas se declaran en `images.remotePatterns` de `next.config`.
- Accesibilidad: `alt` descriptivo, foco visible, contraste suficiente sobre los degradés, `aria-label` en los botones que solo tienen ícono.
- Forma de trabajo: **una etapa por vez**. Al terminar cada etapa, explicar brevemente qué se hizo y cómo probarlo, y esperar el OK antes de seguir.
