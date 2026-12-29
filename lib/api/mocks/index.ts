// Implementación en memoria del contrato, con la misma semántica que el backend:
// - /eventos: solo los que todavía no terminaron, orden por fechaInicio ascendente,
//   q sin tildes ni mayúsculas en título y descripción, paginación base 0.
//   Regla de días para desde/hasta: un evento de hasta 24 h cuenta solo por el día en que
//   empieza; uno de más de 24 h aparece en todos los días que abarca.
// - /eventos/{slug}: también devuelve eventos pasados (el backend responde 200).
// - /lugares: solo lugares con al menos un evento publicado, ordenados por nombre,
//   con cantidadProximosEventos.
// - /sitemap: todos los eventos (también pasados), lugares con eventos y noticias.

import { diaISO } from "@/lib/fechas";
import { normalizar } from "@/lib/formato";
import type {
  Categoria,
  EventoDetalle,
  EventoResumen,
  FiltrosEventos,
  LugarDetalle,
  LugarResumen,
  NoticiaDetalle,
  NoticiaResumen,
  Pagina,
  Sitemap,
} from "../types";
import { categoriasMock, construirEventosMock, construirNoticiasMock, lugaresMock } from "./datos";

const UN_DIA_MS = 24 * 60 * 60 * 1000;

function paginar<T>(items: T[], page = 0, size = 20): Pagina<T> {
  const s = Math.min(Math.max(size, 1), 100);
  return {
    content: items.slice(page * s, page * s + s),
    page,
    size: s,
    totalElements: items.length,
    totalPages: Math.ceil(items.length / s),
  };
}

function aResumen(e: EventoDetalle): EventoResumen {
  const { descripcion: _d, linkEntradas: _l, organizador: _o, lugar, ...resto } = e;
  return { ...resto, lugar: lugar ? { slug: lugar.slug, nombre: lugar.nombre } : null };
}

function eventosVigentes(ahora: Date): EventoDetalle[] {
  return construirEventosMock(ahora).filter((e) => new Date(e.fechaFin ?? e.fechaInicio) >= ahora);
}

/** Días [inicio, fin] en los que "cuenta" un evento según la regla del backend. */
function diasDelEvento(e: EventoDetalle): [string, string] {
  const ini = diaISO(e.fechaInicio);
  if (!e.fechaFin) return [ini, ini];
  const duracion = new Date(e.fechaFin).getTime() - new Date(e.fechaInicio).getTime();
  return duracion > UN_DIA_MS ? [ini, diaISO(e.fechaFin)] : [ini, ini];
}

export function mockEventos(f: FiltrosEventos, ahora: Date): Pagina<EventoResumen> {
  if (f.desde && f.hasta && f.hasta < f.desde) {
    // El backend responde 400; en mocks lo tratamos como lista vacía.
    return paginar([], f.page, f.size);
  }
  const q = f.q ? normalizar(f.q.trim()) : "";

  const lista = eventosVigentes(ahora).filter((e) => {
    const [ini, fin] = diasDelEvento(e);
    if (f.desde && fin < f.desde) return false;
    if (f.hasta && ini > f.hasta) return false;
    if (f.categoria && e.categoria.slug !== f.categoria) return false;
    if (f.gratis !== undefined && e.gratis !== f.gratis) return false;
    if (f.destacado !== undefined && e.destacado !== f.destacado) return false;
    if (q && !normalizar(`${e.titulo} ${e.descripcion ?? ""}`).includes(q)) return false;
    return true;
  });

  return paginar(lista.map(aResumen), f.page, f.size);
}

export function mockEvento(slug: string, ahora: Date): EventoDetalle | null {
  return construirEventosMock(ahora).find((e) => e.slug === slug) ?? null;
}

function contarPorLugar(ahora: Date): Map<string, number> {
  const conteo = new Map<string, number>();
  for (const e of eventosVigentes(ahora)) {
    if (e.lugar) conteo.set(e.lugar.slug, (conteo.get(e.lugar.slug) ?? 0) + 1);
  }
  return conteo;
}

export function mockLugares(ahora: Date): LugarResumen[] {
  const conEventos = new Set(construirEventosMock(ahora).map((e) => e.lugar?.slug));
  const conteo = contarPorLugar(ahora);
  return lugaresMock
    .filter((l) => conEventos.has(l.slug))
    .map(({ descripcion: _d, instagram: _i, ...resumen }) => ({
      ...resumen,
      cantidadProximosEventos: conteo.get(resumen.slug) ?? 0,
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export function mockLugar(slug: string, ahora: Date): LugarDetalle | null {
  const lugar = lugaresMock.find((l) => l.slug === slug);
  if (!lugar) return null;
  const proximos = eventosVigentes(ahora).filter((e) => e.lugar?.slug === slug);
  return {
    ...lugar,
    cantidadProximosEventos: proximos.length,
    proximosEventos: proximos.slice(0, 20).map(aResumen),
  };
}

export function mockCategorias(): Categoria[] {
  return categoriasMock;
}

export function mockNoticias(page = 0, size = 10, ahora: Date): Pagina<NoticiaResumen> {
  const lista = construirNoticiasMock(ahora)
    .sort((a, b) => b.publicadaEn.localeCompare(a.publicadaEn))
    .map(({ contenido: _c, ...resumen }) => resumen);
  return paginar(lista, page, size);
}

export function mockNoticia(slug: string, ahora: Date): NoticiaDetalle | null {
  return construirNoticiasMock(ahora).find((n) => n.slug === slug) ?? null;
}

export function mockSitemap(ahora: Date): Sitemap {
  const eventos = construirEventosMock(ahora);
  // En mocks, "actualizadoEn" ≈ fecha de inicio del evento / publicación de la noticia.
  return {
    eventos: eventos.map((e) => ({ slug: e.slug, actualizadoEn: e.fechaInicio })),
    lugares: mockLugares(ahora).map((l) => ({
      slug: l.slug,
      actualizadoEn: eventos.find((e) => e.lugar?.slug === l.slug)?.fechaInicio ?? ahora.toISOString(),
    })),
    noticias: construirNoticiasMock(ahora).map((n) => ({ slug: n.slug, actualizadoEn: n.publicadaEn })),
  };
}

export { mockAnuncios, mockClic, preciosMock } from "./anuncios";
