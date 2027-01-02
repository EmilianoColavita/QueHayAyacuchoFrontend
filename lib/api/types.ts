// Tipos del contrato del backend (base {API_URL} = .../api/v1).
// Fuente: docs/prompt-frontend-api.md. Si el backend cambia, actualizar acá.

/** Fecha/hora ISO-8601 con offset, siempre en hora argentina: "2026-12-12T21:00:00-03:00". */
export type FechaISO = string;

/** Día calendario "yyyy-MM-dd" (hora de Ayacucho). Usado en los filtros desde/hasta. */
export type DiaISO = string;

export interface Pagina<T> {
  content: T[];
  /** Base 0. */
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

// ── Categorías ──────────────────────────────────────────────────────────────

export interface CategoriaRef {
  slug: string;
  nombre: string;
  /** Nombre de ícono de lucide: music, drama, store, trophy, utensils, sparkles. */
  icono: string | null;
}

export interface Categoria extends CategoriaRef {
  id: number;
}

// ── Lugares ─────────────────────────────────────────────────────────────────

export interface LugarRef {
  slug: string;
  nombre: string;
}

export interface LugarUbicacion extends LugarRef {
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  googleMapsUrl: string | null;
}

export interface LugarResumen {
  id: number;
  slug: string;
  nombre: string;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  imagenUrl: string | null;
  googleMapsUrl: string | null;
  /** Eventos publicados que todavía no terminaron. */
  cantidadProximosEventos: number;
}

export interface LugarDetalle extends LugarResumen {
  descripcion: string | null;
  /** Usuario solo, sin @ ni URL. */
  instagram: string | null;
  /** Máx. 20, ordenados por fecha. */
  proximosEventos: EventoResumen[];
}

// ── Eventos ─────────────────────────────────────────────────────────────────

export interface OrganizadorRef {
  nombre: string;
  /** Usuario solo, sin @ ni URL. */
  instagram: string | null;
}

export interface EventoResumen {
  id: number;
  slug: string;
  titulo: string;
  fechaInicio: FechaISO;
  fechaFin: FechaISO | null;
  /** true: fechaInicio es 00:00 y fechaFin 23:59 → mostrar solo la fecha + "Hora a confirmar". */
  horaAConfirmar: boolean;
  precio: number | null;
  gratis: boolean;
  /** URL absoluta (dev: http://localhost:8080/media/...). Recomendado 1200×630. */
  imagenUrl: string | null;
  /** Ya viene calculado por el backend (destacado vigente). */
  destacado: boolean;
  categoria: CategoriaRef;
  lugar: LugarRef | null;
}

export interface EventoDetalle extends Omit<EventoResumen, "lugar"> {
  lugar: LugarUbicacion | null;
  descripcion: string | null;
  linkEntradas: string | null;
  organizador: OrganizadorRef | null;
}

/** Query params de GET /eventos. */
export interface FiltrosEventos {
  desde?: DiaISO;
  hasta?: DiaISO;
  categoria?: string;
  gratis?: boolean;
  destacado?: boolean;
  q?: string;
  page?: number;
  /** Default 20, máx. 100. */
  size?: number;
}

// ── Noticias ────────────────────────────────────────────────────────────────

export interface NoticiaResumen {
  id: number;
  slug: string;
  titulo: string;
  resumen: string | null;
  imagenUrl: string | null;
  publicadaEn: FechaISO;
}

export interface NoticiaDetalle extends NoticiaResumen {
  contenido: string | null;
}

// ── Sitemap ─────────────────────────────────────────────────────────────────

export interface EntradaSitemap {
  slug: string;
  actualizadoEn: FechaISO;
}

/** GET /sitemap. `eventos` incluye también los pasados (siguen respondiendo 200). */
export interface Sitemap {
  eventos: EntradaSitemap[];
  lugares: EntradaSitemap[];
  noticias: EntradaSitemap[];
}

// ── Propuestas ("Publicá tu evento") ────────────────────────────────────────

/** Lugar elegido en Google Places. Si ya existe uno con ese googlePlaceId, el back lo reutiliza. */
export interface LugarPropuesto {
  googlePlaceId: string;
  nombre: string;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  googleMapsUrl: string | null;
}

export interface OrganizadorPropuesto {
  nombre: string;
  /** Acepta "usuario", "@usuario" o el link al perfil; el back guarda solo el usuario. */
  instagram: string | null;
}

/** Parte `datos` (application/json) del multipart de POST /eventos/propuestas. */
export interface PropuestaEvento {
  titulo: string;
  descripcion: string | null;
  fechaInicio: FechaISO;
  /** Se ignora si horaAConfirmar es true. */
  fechaFin: FechaISO | null;
  horaAConfirmar: boolean;
  /** Pesos. Se ignora si gratis es true. */
  precio: number | null;
  gratis: boolean;
  linkEntradas: string | null;
  /** Slug de la categoría. */
  categoria: string;
  /** null = lugar a confirmar. */
  lugar: LugarPropuesto | null;
  organizador: OrganizadorPropuesto | null;
  /** No se publica. */
  contactoEmail: string;
}

/** 201 de POST /eventos/propuestas. */
export interface PropuestaRecibida {
  id: number;
  titulo: string;
  estado: "PENDIENTE" | "PUBLICADO" | "RECHAZADO";
  imagenUrl: string | null;
  /** Mensaje listo para mostrar. */
  mensaje: string;
}

// ── Publicidad (anuncios de comercios) ──────────────────────────────────────

/**
 * Espacio de un anuncio:
 * - DESTACADO_ARRIBA: un solo comercio por vez, justo debajo de los eventos destacados (home y agenda) y arriba de Lugares.
 * - ENTRE_EVENTOS: el primero, debajo de los eventos normales (no corta la lista); los demás, en la columna lateral en escritorio.
 * - VIDRIERA: tira de logos.
 */
export type Espacio = "DESTACADO_ARRIBA" | "ENTRE_EVENTOS" | "VIDRIERA";

/**
 * GET /anuncios?espacio=&categoria=. Solo comercios activos con abono (o bonificación) vigente.
 * Con `categoria`, primero los que apuntan a esa categoría y después los generales.
 * Nunca trae el destino ni montos: el link siempre es /a/{id} (lo resuelve el servidor de Next).
 */
export interface Anuncio {
  id: number;
  comercio: string;
  rubro: string;
  /** Máx. 60 caracteres. */
  texto: string;
  espacio: Espacio;
  /** URL absoluta o null (se muestra un monograma). */
  logoUrl: string | null;
  /** URL absoluta o null. */
  imagenUrl: string | null;
  /**
   * Canal del destino, para el ícono y el texto del botón («WhatsApp», «Instagram», «Web»).
   * Todavía no está en el contrato (consulta al backend): si no viene, se muestra como WEB.
   */
  destinoTipo?: DestinoTipo | null;
}

/** Tipo del destino de un anuncio (sin la URL, que nunca sale en la respuesta pública). */
export type DestinoTipo = "WHATSAPP" | "INSTAGRAM" | "WEB";

/** 200 de POST /anuncios/{id}/clic (404 si el anuncio no está vigente). */
export interface ClicRegistrado {
  destinoUrl: string;
}

/** GET /publicidad/precios. Montos en pesos enteros, por mes (el evento destacado, por evento). */
export interface PreciosPublicidad {
  destacadoArriba: number;
  entreEventos: number;
  vidriera: number;
  eventoDestacado: number;
  primerMesBonificado: boolean;
  /** Máximo de eventos destacados por día. */
  cupoDestacadosPorDia: number;
}

// ── Errores ─────────────────────────────────────────────────────────────────

/** RFC 7807. `detail` viene en español y se puede mostrar tal cual. */
export interface ProblemDetail {
  type?: string;
  title: string;
  status: number;
  detail: string;
  /** Solo en errores de validación: { campo: mensaje }. */
  errores?: Record<string, string>;
}
