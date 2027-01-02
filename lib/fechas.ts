// Helpers de fechas. Todo se calcula y se muestra en hora de Ayacucho,
// sin importar la zona horaria del servidor o del navegador.
//
// Implementación sin librerías: Intl para formatear y aritmética de días "yyyy-MM-dd".
// Importante con Cache Components: nada de esto llama a `new Date()` sin argumentos
// (salvo `ahora()`), así que se puede usar en cualquier Server Component.

import type { DiaISO, FechaISO } from "@/lib/api/types";

export const ZONA = "America/Argentina/Buenos_Aires";
const LOCALE = "es-AR";

export type Cuando = "hoy" | "manana" | "finde" | "mes" | "mas-adelante";
export const CUANDOS: readonly Cuando[] = ["hoy", "manana", "finde", "mes", "mas-adelante"];

/** Hasta dónde mira «Más adelante» (el backend pide un rango cerrado): un año desde que empieza. */
const DIAS_MAS_ADELANTE = 365;

export function esCuando(valor: unknown): valor is Cuando {
  return typeof valor === "string" && (CUANDOS as readonly string[]).includes(valor);
}

/** Instante actual. En Server Components, llamar dentro de "use cache" o tras `await io()`. */
export function ahora(): Date {
  return new Date();
}

const aDate = (fecha: FechaISO | Date) => (typeof fecha === "string" ? new Date(fecha) : fecha);

// ── Días calendario ("yyyy-MM-dd") ──────────────────────────────────────────

const fmtDia = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" });

/** Día calendario en hora de Ayacucho: "2026-12-12". */
export function diaISO(fecha: FechaISO | Date): DiaISO {
  return fmtDia.format(aDate(fecha));
}

const partes = (dia: DiaISO) => dia.split("-").map(Number) as [number, number, number];
const desdeUTC = (ms: number): DiaISO => new Date(ms).toISOString().slice(0, 10);

export function sumarDias(dia: DiaISO, n: number): DiaISO {
  const [y, m, d] = partes(dia);
  return desdeUTC(Date.UTC(y, m - 1, d + n));
}

/** 0 = domingo … 6 = sábado. */
export function diaDeSemana(dia: DiaISO): number {
  const [y, m, d] = partes(dia);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function ultimoDiaDelMes(dia: DiaISO): DiaISO {
  const [y, m] = partes(dia);
  return desdeUTC(Date.UTC(y, m, 0));
}

/** Arma un ISO con offset argentino (sin horario de verano: siempre -03:00). */
export function isoAyacucho(dia: DiaISO, hora: string): FechaISO {
  return `${dia}T${hora}:00-03:00`;
}

/**
 * Rango desde/hasta (inclusive) para los filtros rápidos, según el contrato:
 * - hoy:          HOY → HOY
 * - manana:       MAÑANA → MAÑANA
 * - finde:        VIERNES → DOMINGO (si hoy ya es viernes, sábado o domingo, desde = HOY)
 * - mes:          HOY → último día del mes
 * - mas-adelante: el 1 del mes que viene → un año después (lo que queda más allá del mes en curso)
 */
export function rangoCuando(cuando: Cuando, instante: Date = ahora()): { desde: DiaISO; hasta: DiaISO } {
  const hoy = diaISO(instante);

  switch (cuando) {
    case "hoy":
      return { desde: hoy, hasta: hoy };

    case "manana": {
      const manana = sumarDias(hoy, 1);
      return { desde: manana, hasta: manana };
    }

    case "finde": {
      const dow = diaDeSemana(hoy);
      const hasta = sumarDias(hoy, dow === 0 ? 0 : 7 - dow);
      const desde = dow === 0 || dow >= 5 ? hoy : sumarDias(hoy, 5 - dow);
      return { desde, hasta };
    }

    case "mes":
      return { desde: hoy, hasta: ultimoDiaDelMes(hoy) };

    case "mas-adelante": {
      const desde = sumarDias(ultimoDiaDelMes(hoy), 1);
      return { desde, hasta: sumarDias(desde, DIAS_MAS_ADELANTE - 1) };
    }
  }
}

// ── Formateo ────────────────────────────────────────────────────────────────

function fmt(fecha: FechaISO | Date, opciones: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALE, { timeZone: ZONA, ...opciones }).format(aDate(fecha));
}

const sinPunto = (s: string) => s.replace(/\.$/, "");

/** Partes del badge de fecha: { dia: "SÁB", numero: "13", mes: "DIC" }. */
export function partesBadge(fecha: FechaISO) {
  return {
    dia: sinPunto(fmt(fecha, { weekday: "short" })).toUpperCase(),
    numero: fmt(fecha, { day: "numeric" }),
    mes: sinPunto(fmt(fecha, { month: "short" })).toUpperCase().slice(0, 3),
  };
}

/** "21:00" */
export function formatearHora(fecha: FechaISO): string {
  return fmt(fecha, { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** "sábado 13 de diciembre" */
export function formatearDia(fecha: FechaISO): string {
  return fmt(fecha, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
}

/** "2026" (año en hora de Ayacucho). */
export function formatearAnio(fecha: FechaISO): string {
  return fmt(fecha, { year: "numeric" });
}

/** "sábado 13 de diciembre" a partir de un día calendario "yyyy-MM-dd". */
export function formatearDiaISO(dia: DiaISO): string {
  return formatearDia(isoAyacucho(dia, "12:00"));
}

/** "12 de diciembre de 2026" (para noticias) */
export function formatearFechaLarga(fecha: FechaISO): string {
  return fmt(fecha, { day: "numeric", month: "long", year: "numeric" });
}

const UN_DIA_MS = 24 * 60 * 60 * 1000;

/** Hora de un evento para tarjetas: "21:00" o "Hora a confirmar". */
export function horaEvento(evento: { fechaInicio: FechaISO; horaAConfirmar: boolean }): string {
  return evento.horaAConfirmar ? "Hora a confirmar" : formatearHora(evento.fechaInicio);
}

/** true si el evento ya terminó (o, sin fechaFin, ya empezó) respecto de `instante`. */
export function yaPaso(evento: { fechaInicio: FechaISO; fechaFin: FechaISO | null }, instante: Date): boolean {
  return new Date(evento.fechaFin ?? evento.fechaInicio).getTime() < instante.getTime();
}

/**
 * Fecha de un evento para mostrar en la ficha:
 * - en una jornada (aunque pase la medianoche): "sábado 13 de diciembre · 21:00 a 01:00"
 * - hora a confirmar: "domingo 13 de diciembre · Hora a confirmar"
 * - varios días: "del 20 al 22 de diciembre" / "del 30 de diciembre al 2 de enero"
 */
export function formatearRangoEvento(evento: {
  fechaInicio: FechaISO;
  fechaFin: FechaISO | null;
  horaAConfirmar: boolean;
}): string {
  const { fechaInicio: inicio, fechaFin: fin } = evento;
  if (evento.horaAConfirmar) return `${formatearDia(inicio)} · Hora a confirmar`;

  const hora = formatearHora(inicio);
  if (!fin) return `${formatearDia(inicio)} · ${hora}`;

  const duracion = aDate(fin).getTime() - aDate(inicio).getTime();
  if (diaISO(inicio) === diaISO(fin) || duracion < UN_DIA_MS) {
    return `${formatearDia(inicio)} · ${hora} a ${formatearHora(fin)}`;
  }

  const mismoMes = fmt(inicio, { month: "long" }) === fmt(fin, { month: "long" });
  const desde = mismoMes ? fmt(inicio, { day: "numeric" }) : fmt(inicio, { day: "numeric", month: "long" });
  return `del ${desde} al ${fmt(fin, { day: "numeric", month: "long" })}`;
}

/** "diciembre de 2026" → "Diciembre 2026" (títulos de grupo por mes). */
export function formatearMesAnio(fecha: FechaISO): string {
  const texto = fmt(fecha, { month: "long", year: "numeric" }).replace(" de ", " ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Agrupa eventos ya ordenados por fecha en bloques por mes (hora de Ayacucho),
 * respetando el orden de llegada: [{ clave: "2026-12", titulo: "Diciembre 2026", eventos }].
 */
export function agruparPorMes<T extends { fechaInicio: FechaISO }>(
  eventos: readonly T[],
): { clave: string; titulo: string; eventos: T[] }[] {
  const grupos: { clave: string; titulo: string; eventos: T[] }[] = [];
  for (const e of eventos) {
    const clave = diaISO(e.fechaInicio).slice(0, 7);
    let grupo = grupos.at(-1);
    if (!grupo || grupo.clave !== clave) {
      grupo = { clave, titulo: formatearMesAnio(e.fechaInicio), eventos: [] };
      grupos.push(grupo);
    }
    grupo.eventos.push(e);
  }
  return grupos;
}
