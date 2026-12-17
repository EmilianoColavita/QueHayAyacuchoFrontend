// Lógica de la página /agenda (sin JSX): lectura de los filtros de la URL, armado de links
// y agrupación de los eventos por día. La vista solo muestra lo que sale de acá.

import type { Categoria, DiaISO, EventoResumen, FiltrosEventos } from "@/lib/api/types";
import { diaISO, esCuando, formatearDiaISO, sumarDias, type Cuando } from "@/lib/fechas";

/** Eventos por "página" de la agenda. "Ver más" pide la siguiente tanda. */
export const POR_PAGINA = 12;
/** Máximo `size` que acepta GET /eventos. */
const SIZE_MAXIMO = 100;
const PAGINAS_MAXIMAS = Math.floor(SIZE_MAXIMO / POR_PAGINA);

export const ETIQUETAS_CUANDO: Record<Cuando, string> = {
  hoy: "Hoy",
  finde: "Este finde",
  mes: "Este mes",
};

/** Filtros de la agenda tal como viven en la URL: ?cuando=&categoria=&gratis=&q=&pagina= */
export interface FiltrosAgenda {
  cuando: Cuando | null;
  categoria: string | null;
  gratis: boolean;
  q: string;
  /** Cuántas tandas de POR_PAGINA se muestran (1 = la primera). */
  pagina: number;
}

export const FILTROS_VACIOS: FiltrosAgenda = { cuando: null, categoria: null, gratis: false, q: "", pagina: 1 };

type SearchParams = Record<string, string | string[] | undefined>;

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Lee y valida los filtros de la query string. Lo desconocido se ignora:
 * una categoría que no existe o un `cuando` inválido no rompen la página.
 */
export function leerFiltrosAgenda(sp: SearchParams, categorias: Pick<Categoria, "slug">[]): FiltrosAgenda {
  const cuando = primero(sp.cuando);
  const categoria = primero(sp.categoria);
  const pagina = Number.parseInt(primero(sp.pagina) ?? "1", 10);

  return {
    cuando: esCuando(cuando) ? cuando : null,
    categoria: categoria && categorias.some((c) => c.slug === categoria) ? categoria : null,
    gratis: primero(sp.gratis) === "true",
    q: (primero(sp.q) ?? "").trim().slice(0, 100),
    pagina: Number.isFinite(pagina) ? Math.min(Math.max(pagina, 1), PAGINAS_MAXIMAS) : 1,
  };
}

/** URL de la agenda con esos filtros (sin los parámetros vacíos, en orden estable). */
export function urlAgenda(f: Partial<FiltrosAgenda>): string {
  const p = new URLSearchParams();
  if (f.cuando) p.set("cuando", f.cuando);
  if (f.categoria) p.set("categoria", f.categoria);
  if (f.gratis) p.set("gratis", "true");
  if (f.q?.trim()) p.set("q", f.q.trim());
  if (f.pagina && f.pagina > 1) p.set("pagina", String(f.pagina));
  const qs = p.toString();
  return qs ? `/agenda?${qs}` : "/agenda";
}

/** Prende o apaga un filtro (los chips funcionan como toggle) y vuelve a la primera tanda. */
export function alternar<K extends "cuando" | "categoria" | "gratis">(
  f: FiltrosAgenda,
  clave: K,
  valor: FiltrosAgenda[K],
): string {
  const nuevo = { ...f, pagina: 1, [clave]: f[clave] === valor ? FILTROS_VACIOS[clave] : valor };
  return urlAgenda(nuevo);
}

export const hayFiltros = (f: FiltrosAgenda) => Boolean(f.cuando || f.categoria || f.gratis || f.q);

/** Parámetros de GET /eventos para esos filtros. `rango` es el desde/hasta del `cuando` (o desde = hoy). */
export function consultaEventos(f: FiltrosAgenda, rango: { desde: DiaISO; hasta?: DiaISO }): FiltrosEventos {
  return {
    desde: rango.desde,
    hasta: rango.hasta,
    categoria: f.categoria ?? undefined,
    gratis: f.gratis ? true : undefined,
    q: f.q || undefined,
    page: 0,
    size: Math.min(f.pagina * POR_PAGINA, SIZE_MAXIMO),
  };
}

const UN_DIA_MS = 24 * 60 * 60 * 1000;

/** Días en los que cuenta un evento (RN-QH-003): hasta 24 h, solo el día en que empieza. */
function diasDelEvento(e: Pick<EventoResumen, "fechaInicio" | "fechaFin">): [DiaISO, DiaISO] {
  const ini = diaISO(e.fechaInicio);
  if (!e.fechaFin) return [ini, ini];
  const duracion = new Date(e.fechaFin).getTime() - new Date(e.fechaInicio).getTime();
  return duracion > UN_DIA_MS ? [ini, diaISO(e.fechaFin)] : [ini, ini];
}

export interface DiaAgenda {
  dia: DiaISO;
  eventos: EventoResumen[];
}

/**
 * Agrupa los eventos por día, en orden. Un evento de varios días aparece en cada día que
 * abarca dentro de [desde, hasta]. Sin `hasta` (agenda completa) y con más tandas por
 * cargar, se corta en el último día que arranca algún evento cargado, para no listar una
 * fiesta larga en días cuyos demás eventos todavía no se pidieron.
 */
export function agruparPorDia(
  eventos: EventoResumen[],
  rango: { desde: DiaISO; hasta?: DiaISO },
  hayMas: boolean,
): DiaAgenda[] {
  const tope =
    rango.hasta ??
    (hayMas
      ? eventos.reduce((max, e) => (diaISO(e.fechaInicio) > max ? diaISO(e.fechaInicio) : max), rango.desde)
      : undefined);

  const porDia = new Map<DiaISO, EventoResumen[]>();
  for (const e of eventos) {
    const [ini, fin] = diasDelEvento(e);
    const desde = ini > rango.desde ? ini : rango.desde;
    const hasta = tope && tope < fin ? tope : fin;
    for (let d = desde; d <= hasta; d = sumarDias(d, 1)) {
      porDia.set(d, [...(porDia.get(d) ?? []), e]);
    }
  }

  return [...porDia.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([dia, lista]) => ({
      dia,
      eventos: lista.sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio)),
    }));
}

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Título de un día de la agenda: "Sábado 13 de diciembre" + "Hoy" / "Mañana" si corresponde. */
export function tituloDia(dia: DiaISO, hoy: DiaISO): { texto: string; extra: string | null } {
  const extra = dia === hoy ? "Hoy" : dia === sumarDias(hoy, 1) ? "Mañana" : null;
  return { texto: mayuscula(formatearDiaISO(dia)), extra };
}

/** Lo que va después del número: "eventos · este finde" (8 eventos · este finde). */
export function textoCantidad(total: number, cuando: Cuando | null): string {
  const base = total === 1 ? "evento" : "eventos";
  return cuando ? `${base} · ${ETIQUETAS_CUANDO[cuando].toLowerCase()}` : base;
}

// ── SEO ─────────────────────────────────────────────────────────────────────

const FRASE_CUANDO: Record<Cuando, string> = { hoy: "hoy", finde: "este finde", mes: "este mes" };

/**
 * Título y descripción de la agenda según los filtros, pensados para búsquedas como
 * "qué hacer en Ayacucho este finde" o "teatro en Ayacucho".
 */
export function metadatosAgenda(f: FiltrosAgenda, categoria: Pick<Categoria, "nombre"> | null) {
  const cuando = f.cuando ? ` ${FRASE_CUANDO[f.cuando]}` : "";
  const gratis = f.gratis ? " gratis" : "";

  let titulo: string;
  if (categoria) titulo = `${categoria.nombre}${gratis} en Ayacucho${cuando}`;
  else if (f.cuando || f.gratis) titulo = `Qué hacer en Ayacucho${cuando}${gratis ? ": eventos gratis" : ""}`;
  else titulo = "Agenda: qué hacer en Ayacucho hoy, este finde y este mes";

  const que = categoria ? categoria.nombre.toLowerCase() : "shows, teatro, ferias, deportes, actividades para chicos y gastronomía";
  const descripcion = f.cuando
    ? `Todo lo que hay para hacer en Ayacucho${cuando}: ${que}${gratis ? ", con entrada gratis" : ""}. Fechas, horarios, lugares y precios.`
    : `Agenda cultural de Ayacucho: ${que}${gratis ? " con entrada gratis" : ""}. Filtrá por hoy, este finde o este mes y armá el plan.`;

  return {
    titulo,
    descripcion,
    /** Canonical: sin búsqueda libre ni paginación. */
    canonical: urlAgenda({ cuando: f.cuando, categoria: f.categoria, gratis: f.gratis }),
    /** Las búsquedas por texto no se indexan (contenido duplicado y casi infinito). */
    indexable: !f.q,
  };
}
