# Maqueta HTML: panel de administración · borrador admin-v1

> Tarjeta #32. Maqueta **estática** del panel de admin, con datos de ejemplo y sin backend. Es la referencia visual
> para cuando se arme `app/admin/...` en Next. No toca la v1, la v2, la v3 ni la app.

**Cómo verla:** abrí `maqueta/borradores/admin-v1/login.html` (o la portada `maqueta/index.html`) con doble clic.
No necesita servidor, pero sí internet: las fuentes, los íconos (lucide) y las fotos (Unsplash) vienen de afuera.
El botón «Ingresar» lleva al inicio sin validar nada.

## Pantallas

| Archivo | Pantalla | Endpoints que usa | Estados (selector abajo a la derecha) |
| --- | --- | --- | --- |
| `login.html` | Login | `POST /auth/login` → `{ token }` (JWT de 8 h) | formulario, ingresando, datos incorrectos (401), demasiados intentos (429), sesión vencida |
| `index.html` | Inicio con resumen | `GET /admin/eventos?estado=PENDIENTE`, `GET /eventos?desde=&hasta=` (finde, próximos 7 días), `GET /admin/noticias` | con datos, al día, cargando, error |
| `propuestas.html` | Moderación de «Publicá tu evento»: cola + detalle | `GET /admin/eventos?estado=PENDIENTE` (la más vieja primero), `PATCH /admin/eventos/{id}/estado` | con pendientes, al día, error |
| `eventos.html` | Lista con pestañas por estado, filtros y destacado | `GET /admin/eventos?estado=`, `PATCH .../destacado`, `DELETE /admin/eventos/{id}` | con datos, cargando, error, sesión vencida |
| `evento.html` · `evento.html?id=…` | Cargar / editar evento | `POST` y `PUT /admin/eventos`, `POST /admin/media`, `GET /admin/lugares`, `GET /categorias` | formulario, con errores (400 con `errores` por campo), guardando, guardado |
| `noticias.html` | Lista: publicadas, programadas, borradores, ocultas | `GET /admin/noticias?estado=`, `PATCH .../estado` | con datos, vacío |
| `noticia.html` · `noticia.html?id=…` | Escribir / editar noticia (publicar, programar o borrador) | `POST` y `PUT /admin/noticias`, `POST /admin/media` | — |
| `lugares.html` | Lista + diálogo de alta y edición con Google Maps | `GET`, `POST`, `PUT` y `DELETE /admin/lugares` (409 si tiene eventos) | — |
| `categorias.html` | Lista + diálogo con selector de ícono de lucide | `GET`, `POST`, `PUT` y `DELETE /admin/categorias` (409 si tiene eventos o si el nombre se repite) | — |

## Decisiones de diseño

- **Marca v3, pero en modo panel**: barra lateral verde bosque con grano y el logo cartel para fondo oscuro; el contenido va
  sobre crema con grano y las tarjetas y tablas en blanco limpio (como en el sitio: el grano sólo en los fondos lisos).
  Fraunces para los títulos y los números de los KPI, y Outfit para todo lo demás.
- **Terracota con contraste AA**: los botones principales y los contadores usan `--terracota-700` con texto blanco; el texto
  chico usa `--terracota-800`, y `--terracota` queda sólo para lo decorativo (íconos, estrella de destacado y foco).
- **Estados con color y texto** (nunca sólo color): Publicado (verde), Pendiente (naranja claro), Rechazado (rojo claro).
  En las noticias se traducen a lo que entiende el admin: *Publicada*, *Programada* (PUBLICADO con fecha futura),
  *Borrador* (PENDIENTE) y *Oculta* (RECHAZADO).
- **Moderación pensada para el celular**: en desktop, la cola y el detalle van lado a lado; en el celular se ve la lista
  y, al tocar una propuesta, el detalle con «Volver a la cola». «Aprobar y publicar» es la acción grande; «Rechazar»
  pide confirmación en un diálogo. El detalle avisa de un **posible duplicado** (mismo día y lugar que un evento
  publicado; se resuelve en el front con `GET /eventos?desde=&hasta=`) y de que **la fecha ya pasó**.
- **Formulario de evento**: secciones cortas (Datos, Cuándo, Dónde, Entrada, Imagen, Organiza) y una columna lateral con
  la publicación (al crear nace **Publicado**, con la opción de dejarlo **Pendiente**), el destacado con su vencimiento y
  una **vista previa** de la tarjeta del sitio. Con «Hora a confirmar» se desactivan las horas (nunca se muestra «00:00»).
  El slug se muestra bloqueado: no cambia al editar.
- **Tablas responsive**: en el celular cada fila pasa a ser una tarjeta con rótulos (`data-label`).
- **Accesibilidad**: link «Saltar al contenido», `aria-current` en el menú, diálogos nativos (`<dialog>` con foco
  atrapado y Escape), interruptores con `role="switch"`, `aria-label` en los botones que sólo tienen ícono, errores
  asociados a sus campos y resumidos arriba con links, y sin animaciones con `prefers-reduced-motion`.

## Lo que el backend no soporta hoy (propuestas, sin cambiar el backend)

1. **Motivo de rechazo**: `PATCH /admin/eventos/{id}/estado` sólo recibe `estado`. El diálogo de rechazo propone un
   motivo (opciones + nota) y avisarle por email a quien lo propuso (`contactoEmail`). Quedó marcado en la maqueta.
2. **Filtros de la lista de eventos**: `GET /admin/eventos` sólo filtra por `estado`. Faltan `q`, `categoria`,
   `desde`/`hasta` (o `cuando=proximos|pasados`), `origen` y `destacado`. Mientras tanto se puede filtrar en el front sobre
   la página cargada (`size` hasta 100).
3. **Propuestas = PENDIENTE de origen FORMULARIO**: no hay filtro por `origen`, así que la cola mezcla las propuestas con
   los eventos que el admin dejó pendientes. Propuesta: `GET /admin/eventos?estado=PENDIENTE&origen=FORMULARIO`.
4. **Resumen del inicio**: no hay un endpoint de resumen; se arma con varias llamadas (`totalElements` de las listas).
   Propuesta: `GET /admin/resumen` con pendientes, finde, próximos, destacados vigentes y noticias programadas.
5. **Lugares creados por propuestas**: al recibir una propuesta con un Place de Google, el lugar se crea en ese momento,
   aunque después se rechace, y van quedando lugares sueltos. Propuesta: crearlo recién al aprobar, o marcarlo
   como «sin revisar».
6. **Cantidad de eventos por lugar**: `LugarAdmin` no la trae (`CategoriaAdmin` sí, `cantidadEventos`). Sirve para saber
   antes de borrar si va a dar 409. En la maqueta, la columna «Eventos» supone ese campo.
7. **Orden de las categorías**: las nuevas se agregan al final y no hay endpoint para reordenarlas.
8. **Organizadores**: no hay `/admin/organizadores`. En el evento sólo se manda nombre e Instagram (el backend reutiliza o
   crea), no se puede elegir uno existente por id ni editar su email o teléfono (`OrganizadorAdmin` los trae).
9. **Sesión**: no hay `GET /auth/me` ni refresh del token; al vencer (8 h) el front sólo puede mandar de nuevo al login
   (estado «sesión vencida»). Tampoco hay cambio de contraseña ni gestión de usuarios (rol único `ADMIN`).
10. **Imágenes huérfanas**: `POST /admin/media` sube, pero no hay forma de borrar una imagen que se reemplazó.

## Capturas

En [`capturas/`](capturas/): escritorio (1440 px) de todas las pantallas y celular (390 px) del login, el inicio, una propuesta,
la lista de eventos y el formulario de evento.

## Convenciones

- `assets/admin.css` (tokens copiados de la v3 + componentes del panel), `assets/admin.js` (shell: barra lateral, formato de
  fechas en hora de Argentina, diálogos, toast, selector de estados) y `assets/datos.js` (datos con la forma de
  `EventoAdmin`, `NoticiaAdmin`, `LugarAdmin` y `CategoriaAdmin`, con fechas relativas a hoy).
- Nada de hex sueltos fuera de `:root`. Mobile-first. Textos con voseo. Sin datos reales de personas (emails `@example.com`).
- Los logos están copiados de `v3/assets/img/` para que la carpeta sea independiente.
