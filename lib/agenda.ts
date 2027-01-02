// Lógica de la página /agenda (sin JSX): lectura de los filtros de la URL, armado de links
// y agrupación de los eventos por día. La vista solo muestra lo que sale de acá.

import type { Categoria, DiaISO, EventoResumen, FiltrosEventos } from "@/lib/api/types";
import { diaISO, esCuando, formatearDiaISO, sumarDias, ultimoDiaDelMes, type Cuando } from "@/lib/fechas";

/** Eventos por "página" de la agenda. "Ver más" pide la siguiente tanda. */
export const POR_PAGINA = 12;
/** Máximo `size` que acepta GET /eventos. */
const SIZE_MAXIMO = 100;
const PAGINAS_MAXIMAS = Math.floor(SIZE_MAXIMO / POR_PAGINA);

/** Etiquetas de la barra de filtros (como en la maqueta de la socia). */
export const ETIQUETAS_CUANDO: Record<Cuando, string> = {
  hoy: "Hoy",
  manana: "Mañana",
  finde: "Finde",
  mes: "Mes",
  "mas-adelante": "Más adelante",
};

/** Cómo se dice en una frase: "Qué hacer en Ayacucho este finde", "3 eventos · este mes". */
export const FRASE_CUANDO: Record<Cuando, string> = {
  hoy: "hoy",
  manana: "mañana",
  finde: "este finde",
  mes: "este mes",
  "mas-adelante": "más adelante",
};

/** Filtros de la agenda tal como viven en la URL: ?cuando=&dia=&categoria=&q=&pagina= */
export interface FiltrosAgenda {
  cuando: Cuando | null;
  /** Un día puntual elegido en el calendario ("yyyy-MM-dd"). Si está, reemplaza a `cuando`. */
  dia: DiaISO | null;
  categoria: string | null;
  q: string;
  /** Cuántas tandas de POR_PAGINA se muestran (1 = la primera). */
  pagina: number;
}

export const FILTROS_VACIOS: FiltrosAgenda = { cuando: null, dia: null, categoria: null, q: "", pagina: 1 };

/** "2026-12-30" válido (una fecha que existe en el calendario). */
export function esDiaISO(valor: unknown): valor is DiaISO {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const [y, m, d] = valor.split("-").map(Number);
  const fecha = new Date(Date.UTC(y, m - 1, d));
  return fecha.getUTCFullYear() === y && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d;
}

type SearchParams = Record<string, string | string[] | undefined>;

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Lee y valida los filtros de la query string. Lo desconocido se ignora:
 * una categoría que no existe o un `cuando` inválido no rompen la página.
 */
export function leerFiltrosAgenda(sp: SearchParams, categorias: Pick<Categoria, "slug">[]): FiltrosAgenda {
  const cuando = primero(sp.cuando);
  const dia = primero(sp.dia);
  const categoria = primero(sp.categoria);
  const pagina = Number.parseInt(primero(sp.pagina) ?? "1", 10);

  return {
    // Un día puntual reemplaza a hoy / finde / mes: son dos formas de elegir la fecha.
    cuando: esCuando(cuando) && !esDiaISO(dia) ? cuando : null,
    dia: esDiaISO(dia) ? dia : null,
    categoria: categoria && categorias.some((c) => c.slug === categoria) ? categoria : null,
    q: (primero(sp.q) ?? "").trim().slice(0, 100),
    pagina: Number.isFinite(pagina) ? Math.min(Math.max(pagina, 1), PAGINAS_MAXIMAS) : 1,
  };
}

/** URL de la agenda con esos filtros (sin los parámetros vacíos, en orden estable). */
export function urlAgenda(f: Partial<FiltrosAgenda>): string {
  const p = new URLSearchParams();
  if (f.dia) p.set("dia", f.dia);
  else if (f.cuando) p.set("cuando", f.cuando);
  if (f.categoria) p.set("categoria", f.categoria);
  if (f.q?.trim()) p.set("q", f.q.trim());
  if (f.pagina && f.pagina > 1) p.set("pagina", String(f.pagina));
  const qs = p.toString();
  return qs ? `/agenda?${qs}` : "/agenda";
}

/**
 * Prende o apaga un filtro (los chips funcionan como toggle) y vuelve a la primera tanda.
 * `cuando` y `dia` se excluyen: prender uno apaga el otro.
 */
export function alternar<K extends "cuando" | "dia" | "categoria">(
  f: FiltrosAgenda,
  clave: K,
  valor: FiltrosAgenda[K],
): string {
  const nuevo: FiltrosAgenda = { ...f, pagina: 1, [clave]: f[clave] === valor ? FILTROS_VACIOS[clave] : valor };
  if (clave === "cuando" && nuevo.cuando) nuevo.dia = null;
  if (clave === "dia" && nuevo.dia) nuevo.cuando = null;
  return urlAgenda(nuevo);
}

export const hayFiltros = (f: FiltrosAgenda) => Boolean(f.cuando || f.dia || f.categoria || f.q);

/** Rango de la consulta: el día del calendario, el de hoy / finde / mes, o (sin nada) de hoy en adelante. */
export function rangoAgenda(
  f: Pick<FiltrosAgenda, "dia">,
  rangoCuando: { desde: DiaISO; hasta: DiaISO } | null,
  hoy: DiaISO,
): { desde: DiaISO; hasta?: DiaISO } {
  if (f.dia) return { desde: f.dia, hasta: f.dia };
  return rangoCuando ?? { desde: hoy };
}

/** Parámetros de GET /eventos para esos filtros. `rango` es el desde/hasta del `cuando` (o desde = hoy). */
export function consultaEventos(f: FiltrosAgenda, rango: { desde: DiaISO; hasta?: DiaISO }): FiltrosEventos {
  return {
    desde: rango.desde,
    hasta: rango.hasta,
    categoria: f.categoria ?? undefined,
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

/** Lo que va después del número: "eventos · este finde" / "eventos · sábado 2 de enero". */
export function textoCantidad(total: number, f: Pick<FiltrosAgenda, "cuando" | "dia">): string {
  const base = total === 1 ? "evento" : "eventos";
  if (f.dia) return `${base} · ${formatearDiaISO(f.dia)}`;
  return f.cuando ? `${base} · ${FRASE_CUANDO[f.cuando]}` : base;
}

// ── Calendario ──────────────────────────────────────────────────────────────

/** Días de un mes ("2026-12") en los que hay al menos un evento. */
export interface MesCalendario {
  mes: string;
  dias: DiaISO[];
}

/** Primer y último día del mes de `dia`. */
export function rangoDelMes(dia: DiaISO): { desde: DiaISO; hasta: DiaISO } {
  const desde = `${dia.slice(0, 7)}-01`;
  return { desde, hasta: ultimoDiaDelMes(desde) };
}

/**
 * Los `cantidad` meses del calendario a partir del de hoy, con el rango a consultar de cada uno
 * (el primero arranca hoy: GET /eventos solo trae los que no terminaron).
 */
export function mesesDelCalendario(hoy: DiaISO, cantidad: number): { mes: string; desde: DiaISO; hasta: DiaISO }[] {
  const meses = [];
  let inicio = rangoDelMes(hoy).desde;
  for (let i = 0; i < cantidad; i++) {
    const { hasta } = rangoDelMes(inicio);
    meses.push({ mes: inicio.slice(0, 7), desde: i === 0 ? hoy : inicio, hasta });
    inicio = sumarDias(hasta, 1);
  }
  return meses;
}

/** Días con eventos dentro de [desde, hasta] (un evento de varios días marca cada día que abarca). */
export function diasConEventos(eventos: EventoResumen[], rango: { desde: DiaISO; hasta: DiaISO }): DiaISO[] {
  return agruparPorDia(eventos, rango, false).map((d) => d.dia);
}

// ── SEO ─────────────────────────────────────────────────────────────────────


/**
 * Título y descripción de la agenda según los filtros, pensados para búsquedas como
 * "qué hacer en Ayacucho este finde" o "teatro en Ayacucho".
 */
export function metadatosAgenda(f: FiltrosAgenda, categoria: Pick<Categoria, "nombre"> | null) {
  const cuando = f.dia ? ` el ${formatearDiaISO(f.dia)}` : f.cuando ? ` ${FRASE_CUANDO[f.cuando]}` : "";
  let titulo: string;
  if (categoria) titulo = `${categoria.nombre} en Ayacucho${cuando}`;
  else if (f.cuando || f.dia) titulo = `Qué hacer en Ayacucho${cuando}`;
  else titulo = "Agenda: qué hacer en Ayacucho hoy, este finde y este mes";

  const que = categoria ? categoria.nombre.toLowerCase() : "shows, teatro, ferias, deportes, gastronomía y mucho más";
  const descripcion = f.cuando || f.dia
    ? `Todo lo que hay para hacer en Ayacucho${cuando}: ${que}. Fechas, horarios, lugares y precios.`
    : `Agenda cultural de Ayacucho: ${que}. Filtrá por hoy, este finde o este mes y armá el plan.`;

  return {
    titulo,
    descripcion,
    /** Canonical: sin búsqueda libre ni paginación. */
    canonical: urlAgenda({ cuando: f.cuando, dia: f.dia, categoria: f.categoria }),
    /** Las búsquedas por texto y los días sueltos del calendario no se indexan (casi infinitos). */
    indexable: !f.q && !f.dia,
  };
}
