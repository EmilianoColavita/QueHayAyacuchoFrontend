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
  - fechas: sin librería, con `Intl` y aritmética de días en `lib/fechas.ts`. **No usar `TZDate` de `@date-fns/tz`**: su constructor llama a `new Date()` y rompe el prerender de Cache Components.
  - `lucide-react` para los íconos
  - los íconos de marca (Instagram, WhatsApp) son SVG propios en `components/ui/BrandIcons.tsx`
- **SEO:** `generateMetadata` en cada página, Open Graph con la imagen del evento (para la vista previa en WhatsApp), JSON-LD `schema.org/Event` en la ficha de evento, `sitemap.xml` y `robots.txt` dinámicos (`app/sitemap.ts`, `app/robots.ts`).
- **Variables de entorno:**
  - `API_URL`: URL base del backend **incluyendo `/api/v1`** (ej. `http://localhost:8080/api/v1`). Solo servidor, se lee en runtime. Si falta, se usa `NEXT_PUBLIC_API_URL`.
  - `MEDIA_URL`: origen **público** de las imágenes del backend (dev: `http://localhost:8080/media`). Acepta varios separados por comas. Se lee en el **build** para armar `images.remotePatterns`, así que en Docker va como build-arg. En `next dev` con localhost se activa `dangerouslyAllowLocalIP`.
  - `NEXT_PUBLIC_SITE_URL`: URL pública del sitio (canonical, OG, sitemap).
  - `USE_MOCKS=true`: la capa `lib/api` devuelve datos de prueba en lugar de llamar al backend.
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: clave de Google Places para el campo "Lugar" de `/publicar` (se lee en el build). Opcional: sin clave, el lugar se manda como `null` ("Lugar a confirmar").
- Se desarrolla en **Windows**. Deploy en un **VPS con Dokploy**, con un Dockerfile multi-stage y `output: "standalone"` (usuario no root, puerto 3000). Build-args: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `MEDIA_URL`; runtime: `API_URL` (y `USE_MOCKS`). Detalle en el README.
- **CI** en `.github/workflows/ci.yml`: lint + build sin backend, y build de la imagen Docker con smoke test.

## Diseño

Referencia visual vigente: la maqueta `maqueta/borradores/v3` (la app quedó con su diseño; el estado anterior, v2, está en el tag `app-v2`). Basado en `../docs/mockup-home.png`, pero con imágenes más grandes y protagonistas, al estilo de un sitio de turismo editorial.

- **Paleta:**
  - fondo crema `#FBF7F0`
  - verde oscuro principal `#1F4D3A`
  - naranja/terracota de acento `#E8622C`
  - texto casi negro
  - verde claro para "Gratis" y naranja claro para los precios
- **Tipografía (buscamos originalidad, que no parezca "otra web más"):**
  - **Fraunces**: títulos, logo y números destacados, con la clase `font-display`. Es una serif "blanda" con los ejes variables `SOFT` 100 y `WONK` 1, que le dan un aire editorial y cálido. La cursiva (`<em>`) se usa como acento, por ejemplo en naranja.
  - **Outfit**: texto, botones, chips y menú, con `font-sans`, que es el default. Sans geométrica redondeada, muy legible en mobile.
- **Logo** (maqueta actualizada de la socia, con nuestra paleta; marca «QUE HAY - ayacucho»): «Qué hay» protagonista en un bloque redondeado apenas inclinado (bosque con letras crema; en el footer, crema con letras bosque) y «AYACUCHO» más chico en una pastilla terracota montada sobre la esquina inferior derecha. Es HTML/CSS, sin imagen raster, medido en `em` (el tamaño sale de una clase de texto), con `fondo="claro"` (barra) u `"oscuro"` (footer) ([components/layout/Logo.tsx](components/layout/Logo.tsx)). Favicon: `app/icon.svg` (el bloque con la «Q» y la pastilla, dibujados sin texto) y `app/apple-icon.tsx`.
- **Tokens de Tailwind v4:** se definen en `app/globals.css` con `@theme`, porque no hay `tailwind.config`.
  - Colores: `crema`, `crema-200`, `linea`, `bosque`, `bosque-900`, `bosque-claro`, `terracota`, `terracota-600`, `terracota-700`, `terracota-800`, `terracota-claro`, `tinta`, `tinta-suave`.
  - **Texto blanco sobre naranja:** usar `bg-terracota-700` (hover `terracota-800`). El `terracota` de marca da 3,4:1 con blanco y no llega a AA.
  - Formas: `rounded-card`, `shadow-card`, `shadow-card-hover`.
  - **Grano de papel** (maqueta v3): utilidad `grano` (`--textura-grano`, ruido SVG en data URI) **solo sobre fondos de color liso**: body crema, barra, menú, filtros de la agenda, «Próximamente», barra de WhatsApp y footer. Fotos, tarjetas y video quedan limpios.
  - `--alto-barra` (4,75rem; 5,75rem desde `lg`): alto de la barra superior, para los `sticky` y el menú del celular.
  - `--alto-filtros` (4rem; 4,5rem desde `lg`): alto de la barra de filtros de la agenda, para la columna del calendario y la franja fija del destacado.
- **Componentes:**
  - tarjetas con bordes redondeados y sombra suave
  - chips de filtro tipo pastilla (el activo, en verde lleno)
  - badge de fecha arriba a la izquierda (`SÁB / 13 / DIC`)
  - etiqueta de precio ("Gratis" en verde claro, "$5.000" en naranja claro)
  - etiqueta "Destacado" naranja con estrella
  - títulos de sección con una línea fina y "Ver más →" en naranja
- **Evento destacado vs normal** (regla del owner; lo decide el admin con el flag `destacado` del backend), en la home y en la agenda:
  - **Destacado** (pago): `TarjetaDestacada`, con foto, fecha, lugar, precio y acceso a «Cómo llegar» y «Entradas» (el resumen no los trae: se piden a la ficha cacheada con `getEvento`).
  - **Normal** (gratis): `FilasEventos`, una lista tipo tabla FECHA | EVENTO | LUGAR con filas separadas por líneas finas; en el celular la fecha va en un bloque a la izquierda y el título y el lugar al lado, sin scroll horizontal. Cada fila linkea a la ficha.
  - **Celular:** mientras se baja por la sección de eventos, el primer destacado queda fijo arriba como una franja compacta (`DestacadoFijo`, `sticky` dentro de la sección: se suelta al terminar y queda debajo de la barra y de los filtros).
- **Diferencias con el mockup:**
  - Hero más alto (~70vh en desktop) con la foto a sangre.
  - El banner de la fiesta destacada va a todo el ancho.

### Home (de arriba hacia abajo)

1. **Header** (maqueta v3): logo (cartel) con Agenda y Lugares pegados a la izquierda (punto terracota en la página actual); a la derecha la **lupa** (`BuscadorBarra`: abre debajo de la barra el buscador predictivo; el índice se pide a `GET /busqueda` la primera vez) y, separados, "Anunciá tu comercio" (crema, secundario) y "Sumá tu evento" (terracota, gratis); en mobile, la lupa y el menú. En el Home flota fija sobre el video como un panel crema con grano cuyo borde baja en una ola y se funde con el video hacia la derecha; apenas se hace scroll (`data-solida`, `BarraAlScroll`) o con el menú abierto pasa a la barra crema entera. Se activa con `body:has([data-hero-home])`; estilos en `.barra` de `app/globals.css`.
2. **Hero** (propuesta de la socia, pedido del owner): más bajo (~55–62vh), con el video de la ciudad en loop (`public/video/hero-ayacucho.mp4`, con la foto como respaldo y sin video con movimiento reducido o ahorro de datos) y, en el **centro**, "¿Qué hacemos hoy?" con la fecha de hoy y la cantidad de eventos ("Martes 29 de diciembre · 2 eventos", link a `/agenda?cuando=hoy`). El velo (`velo-hero`) oscurece el centro; al pie, una curva crema larga (`ola-hero`). El buscador predictivo (`BuscadorPredictivo`, combobox ARIA 1.2, lógica en `lib/busqueda.ts`, índice en `lib/indice-busqueda.ts`) ya no va en el hero sino en la lupa de la barra.
   - **Celular:** con un evento destacado vigente (el que pagó ese lugar), la portada ocupa la pantalla entera (100svh): el título al centro (sin la fecha, que no entra) y el destacado integrado abajo (`DestacadoPortada`: etiqueta «Destacado», título en Fraunces blanco, fecha · hora y lugar; la foto del evento se ve nítida arriba del texto y solo su borde de arriba se funde con el video), con una flecha para bajar. El degradé bosque/tinta va **solo detrás del texto** (`velo-destacado-portada`: 85 % desde la etiqueta, 96 % al pie) para que pase AA sobre cualquier cuadro del video (medido sobre blanco: ≥ 7,3:1). Todo el bloque linkea a la ficha. Sin destacado, la portada es solo el título centrado. Desde tablet no cambia (queda el banner).
3. **Sin fila de categorías** (pedido del owner: en el celular molestaba). Se sacó de la home y de la agenda; el filtro `?categoria=` sigue andando por URL (por ejemplo, desde la ficha de un evento). Las fotos de `public/img/categorias/` quedaron sin uso.
4. **Eventos con la barra de fechas** (`EventosHome`, formato de la maqueta de la socia), justo debajo del hero: la pastilla `BarraCuando` (ícono de calendario + Hoy / Mañana / Finde / Mes / Más adelante, la activa en bosque) queda sticky bajo la barra. Elegir una opción **no navega**: las cinco listas se arman en el servidor (cacheadas, la home sigue estática) y `FiltroHome` muestra una; sin JavaScript, cada opción es un link a `/agenda?cuando=`. Arranca en la primera opción de `CUANDO_POR_DEFECTO` (`lib/site.ts`) que tenga eventos: por ahora (pedido del owner, hay pocos eventos) **Mes** y, si el mes no tiene nada, Más adelante; para volver a Hoy, `["hoy", "manana", "finde"]`. El título y la descripción SEO de la home siguen esa opción (con Mes no dicen «hoy»; el «¿Qué hacemos hoy?» del hero no cambia). Sin título de sección. En escritorio, el mismo layout que la agenda: la lista a la izquierda y a la derecha el calendario con anuncios (`ColumnaCalendario`). La lista (`ListaEventos`) sigue el orden de banners de abajo y tiene la franja fija del destacado en el celular.
5. **Banner** del evento destacado.
6. **"Lugares":** tarjetas con foto y cantidad de próximos eventos.
7. **"Próximamente en la agenda":** los eventos que vienen después del finde, destacados en tarjeta y los demás en filas (reemplaza a "Noticias", según la maqueta aprobada en `maqueta/`).
8. **«Comercios que auspician»** (`ComerciosAuspician`, espacio `VIDRIERA`, maqueta de la socia): grilla de tarjetas blancas con el logo en un bloque arriba (con los colores del comercio), el rubro, el nombre y el canal; cierra con «Tu comercio acá» (punteada, a `/anunciar`). Columnas por container query: 2 en el celular, hasta 5 a lo ancho. También al pie de la agenda y de Lugares.
9. **Barra naranja:** "Recibí la agenda del finde por WhatsApp" con el botón "Sumate".
10. **Cierre** (`SumaTuParte`, maqueta de la socia): dos tarjetas grandes, «¿Organizás algo?» (bosque claro, a `/publicar`) y «¿Tenés un comercio?» (terracota, a `/anunciar`, con la bonificación de `/publicidad/precios`).
   - **Publicidad** («Auspicia», con moderación, **sin cortar las listas**). Orden en la lista de la home y de la agenda (pedido del owner): primero los destacados, justo debajo el primer banner (`DESTACADO_ARRIBA`), después los eventos normales y debajo el siguiente banner (el primer `ENTRE_EVENTOS`). En escritorio, los otros `ENTRE_EVENTOS` van debajo del calendario, sin repetir. Formato de la maqueta de la socia: el anuncio en línea (`TarjetaAnuncio`) es una tarjeta blanca horizontal con el logo cuadrado, «Auspicia · Rubro», el nombre, una línea de texto y el botón del canal; `AnuncioDestacado` es su versión grande (botón lleno y foto a la derecha si es ancha). El canal (ícono y texto: WhatsApp, Instagram o Web) sale de `destinoTipo`, que **todavía no está en el contrato** (opcional; sin él, «Web»). Los mocks traen logos SVG livianos en data URI (`lib/api/mocks/logos.ts`); sin logo, un bloque bosque con las iniciales. Detalle en el README.
11. **Footer** verde oscuro: logo, links, Instagram, "Hecho en Ayacucho ♥" y «Un proyecto de Sintelnet» (`MarcaEmpresa`, datos en `site.empresa`; acepta un `logo` cuando lo tengamos).

### Agenda

Formato de la maqueta de la socia: en escritorio, los eventos a la izquierda y a la derecha el **calendario** (`CalendarioAgenda`, un mes por vez, el de hoy y los dos siguientes, con los días que tienen eventos marcados) con los anuncios `ENTRE_EVENTOS` debajo; la columna acompaña el scroll. Cada día marcado lleva a `/agenda?dia=yyyy-MM-dd` (reemplaza a `cuando`; no se indexa). La barra de filtros es la misma pastilla de la home (`BarraCuando`: Hoy / Mañana / Finde / Mes / Más adelante como links que prenden y apagan el filtro), con el ícono del calendario a la izquierda: en celular y tablet lo abre como una hoja desde abajo; en escritorio lleva el foco al calendario de la derecha. Con un día elegido, se ve un chip con el día y una cruz. «Mañana» es el día siguiente y «Más adelante», desde el 1 del mes que viene (un año). Sin `?cuando=` (ni día ni búsqueda) abre como la home, en `CUANDO_POR_DEFECTO` (el título y el canonical siguen siendo los de `/agenda`). La lista sigue el orden de banners de arriba y «Comercios que auspician» va al final.

## Rutas

```text
app/
├── page.tsx                   Home
├── agenda/page.tsx            Filtros por query params: ?cuando=hoy|manana|finde|mes|mas-adelante | ?dia=yyyy-MM-dd, &categoria=&q=
├── eventos/[slug]/page.tsx    Ficha: foto grande, fecha/hora, lugar con mapa, precio, link de entradas,
│                              "Agregar al calendario" (.ics), "Compartir por WhatsApp"
├── lugares/page.tsx  ·  lugares/[slug]/page.tsx
├── noticias/page.tsx ·  noticias/[slug]/page.tsx
├── publicar/page.tsx          «Sumá tu evento»: formulario público con subida de imagen (o el flyer por WhatsApp)
├── anunciar/page.tsx          «Anunciá tu comercio»: precios de publicidad y contacto por WhatsApp
├── a/[id]/route.ts            Clic en un anuncio: POST /anuncios/{id}/clic y 302 al destino
└── admin/...                  Panel de moderación (más adelante)
```

## Contrato de API del backend

- **Fuente de verdad:** `../docs/prompt-frontend-api.md`, escrito por la sesión del backend. Los tipos están en `lib/api/types.ts`.
- **Backend local:**
  - Requiere Docker Desktop.
  - Se levanta desde `backend/` con `.\mvnw.cmd spring-boot:run` (o desde IntelliJ).
  - Swagger: `http://localhost:8080/swagger-ui.html`.
- **No modificar nada fuera de `frontend/`**, con una excepción: las dudas sobre el contrato se anotan en `../docs/PREGUNTAS-BACKEND.md` (sin inventar campos). El backend responde en `../docs/respuestas-backend.md`.
- **Los `.md` de `../docs/`** (contrato, preguntas y respuestas con el backend) son charlas de trabajo locales y **nunca se suben al repo**: `docs/*.md` está en `.gitignore`. Al repo del frontend solo va `docs/mockup-home.png`.

| Método | Endpoint | Respuesta |
| --- | --- | --- |
| GET | `/eventos?desde=&hasta=&categoria=&gratis=&destacado=&q=&page=&size=` | `Pagina<EventoResumen>` (solo los que no terminaron) |
| GET | `/eventos/{slug}` | `EventoDetalle` (404 si no existe; **los eventos pasados dan 200** → mostrar "Este evento ya pasó") |
| GET | `/lugares` | `LugarResumen[]` (sin paginar, con `cantidadProximosEventos`) |
| GET | `/lugares/{slug}` | `LugarDetalle` (con `proximosEventos`, máx. 20) |
| GET | `/categorias` | `Categoria[]` |
| GET | `/noticias?page=&size=` | `Pagina<NoticiaResumen>` |
| GET | `/noticias/{slug}` | `NoticiaDetalle` |
| GET | `/sitemap` | `Sitemap` (`{ eventos, lugares, noticias }` con `slug` y `actualizadoEn`; incluye eventos pasados) |
| POST | `/eventos/propuestas` | `PropuestaRecibida` (201). Multipart: `datos` (JSON) + `imagen` opcional; lugar como Place de Google. Se usa desde `app/publicar/actions.ts` |
| GET | `/anuncios?espacio=&categoria=` | `Anuncio[]` (vigentes; `DESTACADO_ARRIBA` trae 1 como mucho; con categoría, primero los de esa categoría y después los generales). Sin destino ni montos (el frontend ya acepta un `destinoTipo` opcional, a confirmar) |
| POST | `/anuncios/{id}/clic` | `{ destinoUrl }` (404 si no está vigente). Solo desde `app/a/[id]/route.ts` |
| GET | `/publicidad/precios` | `PreciosPublicidad` (pesos enteros, `primerMesBonificado`, `cupoDestacadosPorDia`) |
| POST | `/auth/login` y `/admin/...` | **todavía no existen** (etapa 5 del backend) |

Detalles del contrato:

- **Paginación:** base 0.
- **Filtros de fecha:** `desde` y `hasta` son días `yyyy-MM-dd` (inclusive).
  - Un evento de **hasta 24 h** cuenta solo por el día en que empieza (una peña de 21:00 a 01:00 es del jueves).
  - Uno de **más de 24 h** aparece en todos los días que abarca.
- **`horaAConfirmar: true`:** `fechaInicio` es 00:00 y `fechaFin` 23:59. Mostrar solo la fecha + "Hora a confirmar", **nunca "00:00"**. Para eso están `horaEvento()` y `formatearRangoEvento()`.
- **Instagram:** siempre el usuario solo, sin `@` ni URL. El link se arma con `urlInstagram()`.
- **Imágenes:** `imagenUrl` es una URL absoluta, 1200×630 recomendado. El backend no las recorta, así que se muestran con `object-cover`, y con un placeholder si vienen en `null`.
- **"Publicá tu evento" (etapa 6):** si el envío pasa por el servidor de Next, **reenviar la IP real del cliente en `X-Forwarded-For`**. El backend limita las propuestas por IP.
- **Fechas:** ISO con offset `-03:00`. Se muestran siempre en `America/Argentina/Buenos_Aires` y en español.
- **Campos que pueden venir en `null`** (la UI lo tiene que contemplar): `fechaFin`, `precio`, `imagenUrl` (hoy siempre es `null` en el backend → placeholder), `lugar` ("Lugar a confirmar"), `organizador`, `descripcion`, `linkEntradas`, coordenadas y `googleMapsUrl`.
- **Íconos de categoría:** `icono` es un nombre de lucide (`music`, `drama`, `store`, `trophy`, `utensils`, `sparkles`).
- **"Cómo llegar":** si hay `googleMapsUrl` se usa ese; si no, una búsqueda por coordenadas. Está resuelto en `urlComoLlegar()` de `lib/formato.ts`.
- **Errores:** ProblemDetail con `detail` en español, listo para mostrar, y `errores` por campo en los 400.

## Capa de datos: `lib/api/`

- Las páginas importan **solo de `@/lib/api`**: `getEventos`, `getEventosCuando("hoy"|"finde"|"mes")`, `getEvento`, `getLugares`, `getLugar`, `getCategorias`, `getNoticias`, `getNoticia` y `getSitemap`.
- Todas son **cacheadas**: `"use cache"` + `cacheLife({ revalidate: 300 })`, salvo las categorías, que usan `"days"`. Llevan `cacheTag` (`eventos`, `evento:{slug}`, `lugares`, `noticias`, `categorias`) para que más adelante el admin pueda invalidar con `revalidateTag`.
- **Los 404 devuelven `null`, no se lanzan.** Un error lanzado dentro de `"use cache"` pierde su clase al serializarse. Patrón: `const e = await getEvento(slug); if (!e) notFound();`.
- `getEventosCuando` calcula el rango de fechas **dentro** del scope cacheado, así la home puede ser estática.
- **Mocks** (`USE_MOCKS=true`): `lib/api/mocks/` replica la semántica del backend.
  - Fechas relativas a hoy, con varios eventos en el próximo finde.
  - Hay un evento ya pasado (solo en el detalle y el sitemap) y uno con hora a confirmar (el torneo de fútbol).
  - Las fotos son de Unsplash, y algunas imágenes van en `null` a propósito para probar el placeholder.
- La página de diagnóstico `/dev/api` se borró en la etapa 7. Para ver qué devuelve la capa, mirá `/sitemap.xml` o las páginas.
- **El build no puede depender del backend** (Docker en Dokploy lo construye sin él): toda llamada en el prerender tiene un respaldo (`try/catch` o `slugsParaPrerender` / `SLUG_RELLENO` de `lib/prerender.ts`, que resuelve como 404 sin llamar a la API). El CI lo verifica con un build con el backend caído.
- **404 real en las fichas** (`/eventos/[slug]`, `/lugares/[slug]`, `/noticias/[slug]`): exportan `ensureStatic = "navigation"` e `instant = false`. Sin eso, un slug que no se prerenderó recibe el *fallback shell* de Partial Prefetching con status 200 y el 404 llega después en el stream (soft 404 con `noindex`). Con `"navigation"` la primera visita espera la página completa, así que `notFound()` da 404. Toda página nueva con `[slug]` tiene que hacer lo mismo, y todo lo que use tiene que estar cacheado. El CI lo verifica en el smoke test de Docker.
- Helpers:
  - `lib/fechas.ts`: `rangoCuando`, `partesBadge`, `horaEvento`, `yaPaso`, `formatearRangoEvento`, `formatearFechaLarga`, etc.
  - `lib/formato.ts`: `formatearPrecio`, `urlComoLlegar`, `urlInstagram` y `normalizar`.

## Convenciones

- En `eslint`, las variables con prefijo `_` se ignoran (descartes intencionales).
- Nombres de dominio en español, igual que la API (`evento`, `lugar`, `fechaInicio`). El código de infraestructura puede ir en inglés.
- Mobile-first: los estilos base son para mobile y se amplían con `sm:`, `md:` y `lg:`.
- Los colores y la tipografía salen de los tokens de Tailwind; nada de hex sueltos en los componentes.
- Componentes en `components/`, agrupados por dominio (`components/eventos/`, `components/layout/`, `components/ui/`).
- Las imágenes externas se declaran en `images.remotePatterns` de `next.config`.
- Accesibilidad: `alt` descriptivo, foco visible, contraste suficiente sobre los degradés, `aria-label` en los botones que solo tienen ícono.
- Forma de trabajo: **una etapa por vez**. Al terminar cada etapa, explicar brevemente qué se hizo y cómo probarlo, y esperar el OK antes de seguir.
