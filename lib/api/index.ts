// Punto de entrada de la capa de datos. Las páginas y componentes SOLO importan de acá.
//
// - Todas las funciones son cacheadas ("use cache" + cacheLife), que es el ISR de Next 16
//   con Cache Components. Los tags permiten invalidar desde el admin con revalidateTag().
// - Los 404 devuelven `null` (no se lanzan: los errores pierden su clase al cruzar el
//   límite de caché). La página decide: `const e = await getEvento(slug); if (!e) notFound();`
// - Con USE_MOCKS=true devuelven datos de prueba (lib/api/mocks).

import { cacheLife, cacheTag } from "next/cache";
import { ahora, rangoCuando, type Cuando } from "@/lib/fechas";
import { apiGet, apiGetOrNull, usarMocks } from "./client";
import {
  mockCategorias,
  mockEvento,
  mockEventos,
  mockLugar,
  mockLugares,
  mockNoticia,
  mockNoticias,
  mockSitemap,
  mockAnuncios,
  preciosMock,
} from "./mocks";
import type {
  Anuncio,
  Categoria,
  Espacio,
  DiaISO,
  EventoDetalle,
  EventoResumen,
  FiltrosEventos,
  LugarDetalle,
  LugarResumen,
  NoticiaDetalle,
  NoticiaResumen,
  Pagina,
  PreciosPublicidad,
  Sitemap,
} from "./types";

export type * from "./types";
export { ApiError } from "./client";
export { enviarPropuesta, type ResultadoPropuesta } from "./propuestas";
export { registrarClic } from "./anuncios";

/** Revalidación de contenido que cambia seguido (eventos, lugares, noticias): 5 minutos. */
const CINCO_MINUTOS = { revalidate: 300 } as const;

// ── Eventos ─────────────────────────────────────────────────────────────────

export async function getEventos(filtros: FiltrosEventos = {}): Promise<Pagina<EventoResumen>> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("eventos");

  if (usarMocks()) return mockEventos(filtros, ahora());
  return apiGet<Pagina<EventoResumen>>("/eventos", { ...filtros });
}

/**
 * Eventos de hoy / este finde / este mes. El rango se calcula dentro del scope
 * cacheado, así se puede usar desde páginas estáticas (home) sin `io()`.
 */
export async function getEventosCuando(
  cuando: Cuando,
  filtros: Omit<FiltrosEventos, "desde" | "hasta"> = {},
): Promise<Pagina<EventoResumen>> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("eventos");

  return getEventos({ ...filtros, ...rangoCuando(cuando) });
}

/**
 * Rango desde/hasta (días "yyyy-MM-dd") de hoy / este finde / este mes, calculado dentro
 * de un scope cacheado para que lo puedan usar páginas estáticas (p. ej. la bajada
 * "Del viernes… al domingo…" de la home). Se revalida con los eventos.
 */
export async function getRangoCuando(cuando: Cuando): Promise<{ desde: DiaISO; hasta: DiaISO }> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("eventos");

  return rangoCuando(cuando);
}

/**
 * Instante "actual" (ISO), cacheado como los eventos. Sirve para decidir "Este evento ya
 * pasó" o el "Hoy" de la agenda sin volver dinámica la página por un `new Date()`.
 */
export async function getInstante(): Promise<string> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("eventos");

  return ahora().toISOString();
}

/** Detalle de un evento. Los eventos que ya pasaron también se devuelven (ver `yaPaso()` en lib/fechas). */
export async function getEvento(slug: string): Promise<EventoDetalle | null> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("eventos", `evento:${slug}`);

  if (usarMocks()) return mockEvento(slug, ahora());
  return apiGetOrNull<EventoDetalle>(`/eventos/${encodeURIComponent(slug)}`);
}

// ── Lugares ─────────────────────────────────────────────────────────────────

export async function getLugares(): Promise<LugarResumen[]> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("lugares", "eventos");

  if (usarMocks()) return mockLugares(ahora());
  return apiGet<LugarResumen[]>("/lugares");
}

export async function getLugar(slug: string): Promise<LugarDetalle | null> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("lugares", "eventos", `lugar:${slug}`);

  if (usarMocks()) return mockLugar(slug, ahora());
  return apiGetOrNull<LugarDetalle>(`/lugares/${encodeURIComponent(slug)}`);
}

// ── Categorías ──────────────────────────────────────────────────────────────

export async function getCategorias(): Promise<Categoria[]> {
  "use cache";
  cacheLife("days");
  cacheTag("categorias");

  if (usarMocks()) return mockCategorias();
  return apiGet<Categoria[]>("/categorias");
}

// ── Noticias ────────────────────────────────────────────────────────────────

export async function getNoticias(page = 0, size = 10): Promise<Pagina<NoticiaResumen>> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("noticias");

  if (usarMocks()) return mockNoticias(page, size, ahora());
  return apiGet<Pagina<NoticiaResumen>>("/noticias", { page, size });
}

export async function getNoticia(slug: string): Promise<NoticiaDetalle | null> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("noticias", `noticia:${slug}`);

  if (usarMocks()) return mockNoticia(slug, ahora());
  return apiGetOrNull<NoticiaDetalle>(`/noticias/${encodeURIComponent(slug)}`);
}

// ── Sitemap ─────────────────────────────────────────────────────────────────

/** Todos los slugs indexables con su fecha de actualización (para app/sitemap.ts). */
export async function getSitemap(): Promise<Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("eventos", "lugares", "noticias");

  if (usarMocks()) return mockSitemap(ahora());
  return apiGet<Sitemap>("/sitemap");
}

// ── Publicidad ──────────────────────────────────────────────────────────────

/**
 * Anuncios vigentes de un espacio. Con `categoria`, primero los que apuntan a esa categoría y
 * después los generales. No traen el destino: se linkean a /a/{id} (ver app/a/[id]/route.ts).
 */
export async function getAnuncios(espacio: Espacio, categoria?: string): Promise<Anuncio[]> {
  "use cache";
  cacheLife(CINCO_MINUTOS);
  cacheTag("anuncios");

  if (usarMocks()) return mockAnuncios(espacio, categoria);
  return apiGet<Anuncio[]>("/anuncios", { espacio, categoria });
}

/** Precios de los espacios de publicidad (página /anunciar). */
export async function getPreciosPublicidad(): Promise<PreciosPublicidad> {
  "use cache";
  cacheLife("hours");
  cacheTag("publicidad");

  if (usarMocks()) return preciosMock;
  return apiGet<PreciosPublicidad>("/publicidad/precios");
}
