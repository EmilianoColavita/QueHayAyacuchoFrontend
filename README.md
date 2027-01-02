# Que hay Ayacucho

Agenda cultural de **Ayacucho** (provincia de Buenos Aires, Argentina). Reúne en un solo lugar todo lo que hay para hacer en la ciudad: eventos, shows, ferias, teatro, deportes, actividades infantiles, gastronomía y noticias culturales.

La idea es simple: que cualquier vecino entre y sepa **qué hay hoy, este finde o este mes**.

![Mockup de la home](docs/mockup-home.png)

---

## Índice

1. [Contexto del producto](#contexto-del-producto)
2. [Arquitectura](#arquitectura)
3. [Requisitos](#requisitos)
4. [Puesta en marcha](#puesta-en-marcha)
5. [Variables de entorno](#variables-de-entorno)
6. [Estructura del repositorio](#estructura-del-repositorio)
7. [Docker y deploy](#docker-y-deploy)
8. [Contrato de la API](#contrato-de-la-api)
9. [Convenciones](#convenciones)
10. [Cosas que conviene saber (gotchas)](#cosas-que-conviene-saber-gotchas)
11. [Estado y roadmap](#estado-y-roadmap)
12. [Cómo colaborar](#cómo-colaborar)

---

## Contexto del producto

| | |
| --- | --- |
| **Público** | Vecinos de Ayacucho. **Mobile-first**: la mayoría entra desde el celular, muchas veces por un link compartido en WhatsApp. |
| **SEO** | Prioridad alta. Cada evento tiene que posicionar en Google (por ejemplo, "qué hacer en Ayacucho este sábado") y verse bien al compartirse por WhatsApp (Open Graph con la foto del evento). |
| **Contenido** | Lo carga un administrador. También cualquier persona desde **"Publicá tu evento"**: esa propuesta queda **pendiente** hasta que un admin la modera. |
| **Idioma** | Español rioplatense, con voseo ("Publicá", "Sumate", "Recibí"). Las fechas se muestran siempre en hora de Argentina. |
| **A futuro** | Eventos destacados pagos, resumen semanal por WhatsApp e ingesta automática de eventos desde posts de Instagram de cuentas locales. |

### Secciones del sitio

| Ruta | Qué es |
| --- | --- |
| `/` | Home: hero «¿Qué hacemos hoy?» con la fecha y la cantidad de eventos, la barra Hoy / Mañana / Finde / Mes / Más adelante con la lista filtrada y el calendario al costado (escritorio), evento destacado, lugares, próximamente |
| `/agenda` | Listado con filtros (`?cuando=hoy\|finde\|mes&categoria=&q=`) |
| `/eventos/[slug]` | Ficha del evento: foto, fecha, lugar con mapa, precio, entradas, "Agregar al calendario", "Compartir por WhatsApp" |
| `/lugares`, `/lugares/[slug]` | Lugares de la ciudad y sus próximos eventos |
| `/noticias`, `/noticias/[slug]` | Noticias culturales |
| `/publicar` | «Sumá tu evento» (gratis): formulario público para proponer un evento, o el flyer por WhatsApp |
| `/anunciar` | «Anunciá tu comercio»: precios de los espacios de publicidad (`GET /publicidad/precios`) y contacto por WhatsApp |
| `/busqueda` | Índice JSON (próximos eventos y lugares) del buscador predictivo de la barra; cacheado 5 minutos |
| `/a/[id]` | Clic en un anuncio: registra el clic (`POST /anuncios/{id}/clic`) y redirige 302 al comercio |
| `/admin` | Panel de moderación (más adelante) |

---

## Arquitectura

```text
            Navegador (celular)
                   │
                   ▼
   ┌──────────────────────────────────┐
   │  frontend/  Next.js 16 (SSR/ISR) │  ← SEO, páginas, formularios
   └──────────────────────────────────┘
                   │ fetch desde el servidor (API_URL)
                   ▼
   ┌──────────────────────────────────┐
   │  backend/   Spring Boot 4 (REST) │  ← /api/v1, Swagger, JWT admin
   └──────────────────────────────────┘
                   │ JPA + Flyway
                   ▼
   ┌──────────────────────────────────┐
   │  PostgreSQL 17 (docker-compose)  │
   └──────────────────────────────────┘
```

- **El frontend llama a la API solo desde el servidor de Next**, nunca desde el navegador. Las páginas se renderizan en el servidor y se cachean unos 5 minutos (ISR), lo que es clave para el SEO y la velocidad en el celular.
- **Las imágenes** las sirve el backend en `/media/...` y las carga el navegador, así que su URL tiene que ser pública.
- **Deploy:** un VPS con **Dokploy**, con un Dockerfile multi-stage para cada aplicación.

### Stack

| Capa | Tecnología |
| --- | --- |
| Frontend | Next.js **16.5** (App Router, Cache Components), React 19, TypeScript estricto, Tailwind CSS **4**, `lucide-react`, tipografías Fraunces y Outfit (`next/font`) |
| Backend | Java **21**, Spring Boot **4.2**, Spring Web MVC, Spring Data JPA, Bean Validation, Spring Security + JWT, springdoc-openapi (Swagger), Lombok |
| Base de datos | PostgreSQL 17. Las migraciones se hacen **siempre** con Flyway (`ddl-auto=validate`) |
| Tests backend | JUnit 5 + Testcontainers (Postgres real en Docker) |
| Infra | Docker / docker-compose, Dokploy |

---

## Requisitos

| Herramienta | Versión | Para qué |
| --- | --- | --- |
| **Git** | cualquiera reciente | |
| **Node.js** | **22 LTS** (probado con 22.20) | Frontend |
| **npm** | 10+ (viene con Node) | Frontend |
| **Java JDK** | **21** | Backend. Maven **no** hace falta instalarlo: se usa el wrapper `mvnw` |
| **Docker Desktop** | reciente, **abierto** al trabajar | Postgres de desarrollo y tests con Testcontainers |

Editores recomendados: **VS Code** para el frontend e **IntelliJ IDEA** (Community alcanza) para el backend. El backend trae las configuraciones de ejecución en `backend/.run/`.

> El equipo desarrolla en **Windows**. Los comandos de abajo son para PowerShell. En macOS o Linux, usá `./mvnw` en lugar de `.\mvnw.cmd`.

---

## Puesta en marcha

### 1. Clonar

```powershell
git clone <url-del-repo> que-hay-ayacucho
cd que-hay-ayacucho
```

### 2. Backend (API en `http://localhost:8080`)

Con **Docker Desktop abierto**:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

- El perfil `dev` es el default. **Levanta solo el contenedor de Postgres** usando el `docker-compose.yml` de la raíz, que expone el puerto **5433** del host. Al frenar la app, Postgres sigue corriendo.
- Flyway crea el esquema y, en `dev`, carga **datos de prueba**: unos 12 eventos entre hoy y las próximas 4 semanas, 4 lugares, 6 categorías y 3 noticias.
- **Swagger UI:** <http://localhost:8080/swagger-ui.html> · **OpenAPI JSON:** <http://localhost:8080/v3/api-docs>
- **Desde IntelliJ:** usá las configuraciones "Backend (dev, via Maven)" y "Tests".
- **Tests:** `.\mvnw.cmd test`. Necesitan Docker, porque usan Testcontainers.

### 3. Frontend (web en `http://localhost:3000`)

```powershell
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Abrí <http://localhost:3000>.

**No hace falta tener el backend levantado para trabajar en el frontend.** Con `USE_MOCKS=true` en `.env.local`, que es el valor por defecto del ejemplo, la capa de datos devuelve datos de prueba realistas de Ayacucho, con fotos. Para usar la API real, levantá el backend, poné `USE_MOCKS=false` y reiniciá `npm run dev`.

> Para ver qué devuelve la capa de datos sin abrir el sitio, mirá el sitemap: **<http://localhost:3000/sitemap.xml>** lista todos los eventos, lugares y noticias, con mocks o con el backend real según la configuración.

### Scripts del frontend

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (Turbopack) |
| `npm run build` | Build de producción. También chequea los tipos |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Chequeo de tipos sin compilar |

---

## Variables de entorno

Nunca se commitean los archivos `.env` ni `.env.local`. Solo los `.env.example`.

### Frontend (`frontend/.env.local`)

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `API_URL` | `http://localhost:8080/api/v1` | URL base de la API, **incluyendo `/api/v1`**. Solo la usa el servidor y se lee en runtime |
| `MEDIA_URL` | `http://localhost:8080/media` | Origen **público** de las imágenes del backend (acepta varios separados por comas). Se lee **en el build** para configurar `next/image` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL pública del sitio, para los links canónicos, Open Graph, `sitemap.xml` y `robots.txt`. Se lee **en el build** (va como build-arg en Docker) |
| `USE_MOCKS` | `true` | `true` devuelve datos de prueba sin llamar al backend |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | `AIza…` | Clave de Google Maps para buscar el lugar en "Publicá tu evento" (Google Places). Opcional: sin clave, el formulario avisa y el evento se manda como "Lugar a confirmar". Se lee **en el build** (va como build-arg en Docker). Ver [Clave de Google Maps](#clave-de-google-maps) |

#### Clave de Google Maps

El campo "Lugar" de `/publicar` usa **Google Places (API nueva)** desde el navegador: el backend recibe el lugar elegido con su `googlePlaceId` y lo reutiliza si ya existe.

1. En [Google Cloud Console](https://console.cloud.google.com/), creá (o elegí) un proyecto con **facturación activada**. Places tiene un cupo mensual gratis que alcanza de sobra para este uso.
2. En *APIs y servicios → Biblioteca*, habilitá **Maps JavaScript API** y **Places API (New)**.
3. En *APIs y servicios → Credenciales*, creá una **clave de API** y restringila:
   - *Restricciones de aplicación*: **Referentes HTTP**, con el dominio del sitio (p. ej. `https://quehayayacucho.com.ar/*`) y, para desarrollo, `http://localhost:3000/*`.
   - *Restricciones de API*: solo **Maps JavaScript API** y **Places API (New)**.
4. Ponela en `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (`.env.local` en desarrollo; en Dokploy, como **build-arg**, porque las `NEXT_PUBLIC_*` se incrustan en el build).

La clave queda visible en el navegador (es pública por diseño): lo que la protege son las restricciones del punto 3. Si falta o Google la rechaza, el formulario muestra un aviso y manda `lugar: null` ("Lugar a confirmar").

### Raíz y backend (`.env`, a partir de `.env.example`)

| Variable | Descripción |
| --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Credenciales de Postgres para docker-compose (default `quehay` en las tres) |
| `SPRING_PROFILES_ACTIVE` | `dev` (default) o `prod` |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Conexión a la base. En `dev` tienen defaults que apuntan a `localhost:5433` |
| `CORS_ALLOWED_ORIGINS` | Orígenes permitidos (en `dev`, `http://localhost:3000`) |
| `PORT` | Puerto del backend (default `8080`) |

---

## Estructura del repositorio

```text
que-hay-ayacucho/
├── README.md                 ← este archivo
├── docker-compose.yml        Postgres de desarrollo (puerto 5433)
├── .env.example              Variables de la raíz y del backend
├── docs/
│   └── mockup-home.png           Mockup de referencia de la home
│
├── backend/                  Spring Boot: organizado por funcionalidad, no por capa
│   ├── CLAUDE.md                 Contexto técnico del backend
│   ├── src/main/java/com/quehay/
│   │   ├── evento/  lugar/  categoria/  noticia/  organizador/
│   │   ├── sitemap/  auth/  (moderacion/  media/  más adelante)
│   │   └── common/               Errores (ProblemDetail), paginación, CORS, slugs
│   └── src/main/resources/db/
│       ├── migration/            Migraciones Flyway V1, V2, … (todas las envs)
│       └── dev/                  Datos de prueba (solo perfil dev)
│
└── frontend/                 Next.js
    ├── CLAUDE.md                 Contexto técnico del frontend
    ├── app/                      Rutas (App Router), layout, estilos globales
    │   └── globals.css           Design tokens (colores, tipografías, sombras)
    ├── components/
    │   ├── layout/               Header, Footer, Logo, menú mobile
    │   └── ui/                   Componentes genéricos
    └── lib/
        ├── api/                  Capa de datos: tipos, cliente HTTP y mocks
        ├── fechas.ts             Fechas en hora de Ayacucho (rangos hoy/finde/mes, formateo)
        ├── formato.ts            Precio, "Cómo llegar", Instagram, normalización de texto
        └── site.ts               Nombre, URLs y navegación del sitio
```

> Los archivos `CLAUDE.md` tienen el contexto detallado de cada parte: stack, convenciones y decisiones. Vale la pena leerlos aunque no uses Claude Code.

---

## Docker y deploy

El frontend se despliega como una imagen Docker en el VPS con **Dokploy**. El [`Dockerfile`](Dockerfile) es multi-stage y usa el build **standalone** de Next (`output: "standalone"` en `next.config.ts`): la imagen final lleva solo `server.js`, los `node_modules` que hacen falta, `public/` y `.next/static`, corre con Node Alpine y un **usuario sin privilegios** (`quehay`, uid 10001), escucha en el puerto **3000** y trae un `HEALTHCHECK` contra `/robots.txt`.

```bash
docker build -t quehay-frontend \
  --build-arg NEXT_PUBLIC_SITE_URL=https://quehayayacucho.com.ar \
  --build-arg MEDIA_URL=https://api.quehayayacucho.com.ar/media \
  --build-arg NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIza... \
  .

docker run -p 3000:3000 -e API_URL=https://api.quehayayacucho.com.ar/api/v1 quehay-frontend
```

Para probarla sin backend: `docker build --build-arg USE_MOCKS=true -t quehay-frontend .` y `docker run -p 3000:3000 quehay-frontend`.

### Variables en Docker / Dokploy

| Variable | Cuándo | Para qué |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | **build-arg** | URL pública del sitio: canonical, Open Graph, `sitemap.xml` y `robots.txt`. Se incrusta en el build |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | **build-arg** | Clave de Google Places para "Publicá tu evento" (opcional). Se incrusta en el JS del navegador |
| `MEDIA_URL` | **build-arg** | Origen público de las imágenes del backend, para `next/image` |
| `API_URL` | **runtime** (env) | URL del backend con `/api/v1`, vista **desde el contenedor** (p. ej. la red interna de Dokploy). También se puede pasar como build-arg para prerenderizar con datos |
| `USE_MOCKS` | runtime (y build-arg) | `true` solo para probar la imagen sin backend. En producción, `false` (default) |
| `PORT` | runtime | Puerto del server (default `3000`) |

- Si cambia una variable de **build**, hay que **volver a construir** la imagen: cambiarla en el entorno del contenedor no alcanza.
- **El build no necesita el backend.** Si no responde, las páginas se arman sin datos (o con el slug de relleno en las fichas) y se completan solas en la primera revalidación (unos 5 minutos; el sitemap, 1 minuto). Lo mismo cubre el job de CI "Lint y build (sin backend)".
- Ningún `.env` entra a la imagen (`.dockerignore`): todo se pasa por build-args o variables del contenedor.
- Si hay un proxy delante (Traefik en Dokploy), tiene que aceptar cuerpos de hasta **6 MB** por la imagen de "Publicá tu evento" y reenviar `X-Forwarded-For`.

### SEO: sitemap y robots

- **`/sitemap.xml`** ([`app/sitemap.ts`](app/sitemap.ts)): páginas fijas (home, agenda, lugares, noticias, publicar) más todas las fichas de eventos (incluidos los pasados, que siguen respondiendo 200), lugares y noticias que devuelve `GET /sitemap`, con `lastModified` desde `actualizadoEn`. Se cachea una hora y se invalida con los tags `eventos`, `lugares` y `noticias`.
- **`/robots.txt`** ([`app/robots.ts`](app/robots.ts)): permite todo lo público, bloquea `/admin`, `/dev` y las descargas `.ics` de `/eventos/*/calendario`, y apunta al sitemap. Las variantes de la agenda que no conviene indexar (búsquedas, combinaciones de filtros) no se bloquean: llevan `noindex` en su metadata.

### CI (GitHub Actions)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) corre en cada PR y en `main`:

1. **Lint y build (sin backend):** `npm run lint` y `npm run build` con el backend caído, como en Dokploy.
2. **Imagen Docker:** construye la imagen con mocks, verifica que no corra como root, la levanta, espera el healthcheck y prueba las páginas, `robots.txt`, `sitemap.xml`, el JSON-LD de una ficha y el optimizador de imágenes.

---

## Contrato de la API

La **fuente de verdad** es la documentación OpenAPI del backend: **Swagger UI** en <http://localhost:8080/swagger-ui.html> y JSON en <http://localhost:8080/v3/api-docs>, con el backend levantado. En el frontend, los tipos TypeScript del contrato están en `frontend/lib/api/types.ts`. Resumen (base `/api/v1`):

| Método | Endpoint | Devuelve |
| --- | --- | --- |
| GET | `/eventos?desde=&hasta=&categoria=&gratis=&destacado=&q=&page=&size=` | Página de `EventoResumen` (solo los que no terminaron) |
| GET | `/eventos/{slug}` | `EventoDetalle` (un evento pasado también responde 200) |
| GET | `/lugares` · `/lugares/{slug}` | Lugares con `cantidadProximosEventos` · detalle con los próximos eventos |
| GET | `/categorias` | Música, Teatro, Ferias, Deportes, Gastronomía, Otros |
| GET | `/noticias?page=&size=` · `/noticias/{slug}` | Noticias |
| GET | `/sitemap` | Slugs indexables con `actualizadoEn` |
| POST | `/eventos/propuestas` | Propuesta pública "Publicá tu evento" (multipart: `datos` JSON + `imagen` opcional). Queda pendiente de moderación |
| POST | `/auth/login`, `/admin/...` | *Próximamente:* panel de administración (JWT) |

Reglas importantes:

- **Fechas:** ISO-8601 con offset (`2026-12-12T21:00:00-03:00`). Siempre se muestran en `America/Argentina/Buenos_Aires`.
- **Paginación:** base **0**.
- **Filtro por días:** un evento de hasta 24 h cuenta solo por el día en que empieza. Uno de más de 24 h aparece en todos los días que abarca.
- **`horaAConfirmar: true`:** se muestra solo la fecha y "Hora a confirmar", nunca "00:00".
- **Campos que pueden venir en `null`:** muchos (imagen, lugar, precio, organizador…). La UI siempre tiene que contemplarlo.
- **Errores:** formato **ProblemDetail** (RFC 7807), con `detail` en español listo para mostrar y `errores: { campo: mensaje }` en las validaciones.

---

## Convenciones

### Generales

- El **dominio va en español** (`evento`, `lugar`, `fechaInicio`), sin tildes en los identificadores. El código de infraestructura puede ir en inglés.
- Los mensajes al usuario y los errores, en **español rioplatense**.
- **Slugs** autogenerados a partir del título (minúsculas, sin tildes, guiones y sufijo `-2`, `-3`, … si se repite).
- **El contrato de la API no se cambia sin acordarlo.** Si al frontend le falta un dato, se acuerda con quien trabaja en el backend en vez de inventar campos.

### Frontend

- **Mobile-first:** los estilos base son para el celular y se amplían con `sm:`, `md:` y `lg:`.
- **Server Components por defecto.** `"use client"` solo para lo interactivo: filtros, menú, formularios.
- **Las páginas y los componentes nunca hacen `fetch` directo.** Siempre importan de `@/lib/api`.
- Colores y tipografías solo desde los tokens de Tailwind (`bg-crema`, `text-bosque`, `bg-terracota`, `font-display`…), **nada de hex sueltos**.
- Todas las imágenes con `next/image`.
- Accesibilidad: `alt` descriptivo, foco visible y `aria-label` en los botones que solo tienen ícono.

### Backend

- Organizado **por funcionalidad** (`evento/`, `lugar/`…), no por capa.
- **DTOs como `record`**. Las entidades nunca se exponen en los controllers.
- **Todo cambio de esquema es una migración Flyway nueva** (`V5__...sql`). Nunca se edita una migración que ya existe.
- Lo sensible va siempre por variables de entorno.

### Diseño

- Paleta:
  - crema `#FBF7F0` (fondo)
  - verde bosque `#1F4D3A` (principal)
  - terracota `#E8622C` (acento)
- Tipografías:
  - **Fraunces** (serif "blanda") para títulos y logo
  - **Outfit** para texto e interfaz
- Referencia visual: [`docs/mockup-home.png`](docs/mockup-home.png), con imágenes más grandes y un estilo editorial de turismo.

#### Fotos de las categorías

Hoy no se muestran: la fila de categorías se sacó de la home y de la agenda (pedido del owner). Quedan en el repo por si vuelve.

`public/img/categorias/<slug>.webp`: 640×800 (4:5), WebP, de 14 a 90 KB. Todas de Unsplash, con la
[licencia Unsplash](https://unsplash.com/license): uso libre, comercial incluido, sin atribución obligatoria. Las
fuentes de `musica`, `teatro`, `ferias`, `deportes` y `gastronomia` están en el
[README de la maqueta v2](maqueta/borradores/v2/README.md#fuentes-de-las-fotos-de-categorías).

| Archivo | Foto original | Autor |
| --- | --- | --- |
| `otros.webp` | [Manos en el torno de un taller de cerámica](https://unsplash.com/photos/hands-shaping-clay-on-pottery-wheel-Et_IqYSNv2A) | Vitaly Gariev ([@silverkblack](https://unsplash.com/@silverkblack)) |

---

## Cosas que conviene saber (gotchas)

1. **Next.js 16 no es el Next que quizás conocés.** Tiene **Cache Components** activado:
   - El ISR se hace con `"use cache"` y `cacheLife()`, **no** con `fetch(..., { next: { revalidate } })` ni con `export const revalidate`.
   - `new Date()` o `Math.random()` en un Server Component **rompen el prerender** si no están dentro de `"use cache"`.
   - `params` y `searchParams` son Promises.
   - La documentación correcta para esta versión viene incluida en `frontend/node_modules/next/dist/docs/`.
2. **No uses `TZDate` de `@date-fns/tz` en el frontend.** Su constructor llama a `new Date()` y rompe el prerender. Para fechas, usá los helpers de `lib/fechas.ts`, que funcionan con `Intl`.
3. **Los 404 de la API devuelven `null`, no lanzan un error.** Patrón: `const e = await getEvento(slug); if (!e) notFound();`. Un error lanzado dentro de `"use cache"` pierde su clase al serializarse.
4. **Postgres de dev escucha en el puerto 5433**, no en el 5432, para no chocar con un Postgres instalado localmente.
5. **`MEDIA_URL` se lee en el build**, no en runtime. Si cambia el dominio de las imágenes, hay que volver a compilar el frontend.
7. **Publicidad («Auspicia»):** los anuncios vienen de `GET /anuncios?espacio=&categoria=` (`getAnuncios`, tag `anuncios`) y **nunca linkean directo al destino**: van a `/a/{id}`, que cuenta el clic desde el servidor (con la IP en `X-Forwarded-For`) y redirige. Los links llevan `rel="sponsored nofollow"` y `/a/` está bloqueado en `robots.txt`. Espacios: `DESTACADO_ARRIBA` (en la lista de eventos del Home y de la agenda, justo debajo de los destacados; arriba de Lugares), `ENTRE_EVENTOS` (el primero, debajo de los eventos normales del Home y de la agenda; los siguientes, en escritorio, en la columna lateral debajo del calendario, sin repetir; y «Para completar la salida» en la ficha, según la categoría) y `VIDRIERA` («Comercios que auspician», grilla de logos al pie del Home, la agenda y Lugares). Formato de la maqueta de la socia: tarjeta blanca con el logo, «Auspicia · Rubro», el nombre y el botón del canal; el canal (WhatsApp, Instagram o Web) sale de `destinoTipo`, un campo opcional que **todavía no está en el contrato** (sin él, se muestra «Web»). Si el backend falla, la página sale sin anuncios. El número de WhatsApp del equipo va en `site.whatsappEquipo` (`lib/site.ts`, pendiente).
6. **Formulario "Publicá tu evento":** se envía con una Server Action (`app/publicar/actions.ts`), que reenvía la IP real del cliente en `X-Forwarded-For` porque el backend limita las propuestas por IP. El límite de cuerpo de las Server Actions se subió a 6 MB (`experimental.serverActions.bodySizeLimit` en `next.config.ts`) para la imagen de hasta 5 MB; si hay un proxy delante, tiene que aceptar ese tamaño.

---

## Estado y roadmap

### Frontend

- [x] 1. Proyecto, design tokens, tipografías, layout con header y footer
- [x] 2. Capa `lib/api` (tipos, cliente, mocks) y helpers de fechas
- [x] 3. Home completa y responsive
- [x] 4. Agenda con filtros y ficha de evento con SEO completo (metadata, OG, JSON-LD)
- [ ] 5. Lugares y noticias
- [x] 6. Formulario "Publicá tu evento"
- [x] 7. Sitemap, robots y Dockerfile (con CI en GitHub Actions)

### Backend

- [x] 1. Proyecto, docker-compose, perfiles y Flyway
- [x] 2. Entidades, migraciones y datos de prueba
- [x] 3. Endpoints públicos de lectura, Swagger y tests (más los ajustes V4 pedidos por el front)
- [ ] 4. Propuestas públicas y subida de imágenes
- [ ] 5. Auth JWT, endpoints de admin y moderación
- [ ] 6. Dockerfile de producción

**Después del MVP:** eventos destacados pagos, resumen semanal por WhatsApp e ingesta desde Instagram.

---

## Cómo colaborar

1. Leé este README y el `CLAUDE.md` de la parte en la que vas a trabajar.
2. Trabajá en una rama propia (`feature/home-este-finde`, `fix/badge-fecha`…) y abrí un Pull Request contra `main`.
3. Antes de abrir el PR:
   - **frontend:** `npm run lint` y `npm run build`, sin errores
   - **backend:** `.\mvnw.cmd test`, en verde
4. Trabajamos **por etapas chicas**: una funcionalidad por PR, con una descripción breve de qué cambia y cómo probarlo.
5. Si tocás el contrato de la API, mantené al día la documentación de Swagger y `frontend/lib/api/types.ts`, y avisá a quien esté trabajando en la otra parte.

---

Hecho en Ayacucho ♥
