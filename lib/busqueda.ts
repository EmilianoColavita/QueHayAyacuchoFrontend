// Búsqueda predictiva del hero: lógica pura (sin React), compartida por el servidor, que arma
// el índice, y por el cliente, que filtra mientras se escribe.

import { normalizar } from "@/lib/formato";

export type TipoSugerencia = "evento" | "lugar";

/** Una entrada del índice: lo que se muestra y el texto normalizado donde se busca. */
export interface EntradaBusqueda {
  tipo: TipoSugerencia;
  titulo: string;
  url: string;
  /** Segunda línea: "sábado 13 de diciembre · Teatro Municipal" o "Lugar · 3 próximos". */
  detalle: string;
  /** Título + categoría + lugar (o nombre + dirección), en minúsculas y sin tildes. */
  texto: string;
}

/** Desde cuántas letras se sugiere. */
export const MIN_LETRAS = 2;
/** Máximo de sugerencias (sin contar «Ver todos los resultados»). */
export const MAX_SUGERENCIAS = 6;
/** Hasta cuántos eventos, para dejar lugar a los lugares. */
export const MAX_EVENTOS = 4;

/** 0: el título empieza con lo escrito; 1: alguna palabra empieza con eso; 2: lo contiene en otro lado. */
function puntaje(entrada: EntradaBusqueda, q: string): number {
  const titulo = normalizar(entrada.titulo);
  if (titulo.startsWith(q)) return 0;
  return ` ${titulo}`.includes(` ${q}`) ? 1 : 2;
}

/**
 * Filtra el índice con `consulta` (sin distinguir mayúsculas ni tildes). Devuelve hasta
 * MAX_SUGERENCIAS, con a lo sumo MAX_EVENTOS eventos si hay lugares para completar, y el
 * total de coincidencias. `q` es la consulta normalizada (para resaltar).
 */
export function buscarSugerencias(indice: readonly EntradaBusqueda[], consulta: string) {
  const q = normalizar(consulta.trim());
  if (q.length < MIN_LETRAS) return { q, items: [] as EntradaBusqueda[], total: 0 };

  const coinciden = indice
    .filter((e) => e.texto.includes(q))
    .map((e) => ({ e, p: puntaje(e, q) }))
    .sort((a, b) => a.p - b.p); // sort estable: a igual puntaje se mantiene el orden por fecha

  const elegidos: typeof coinciden = [];
  let eventos = 0;
  for (const c of coinciden) {
    if (elegidos.length === MAX_SUGERENCIAS) break;
    if (c.e.tipo === "evento" && eventos === MAX_EVENTOS) continue;
    elegidos.push(c);
    if (c.e.tipo === "evento") eventos++;
  }
  // Si faltaron lugares para completar, se suman más eventos.
  for (const c of coinciden) {
    if (elegidos.length === MAX_SUGERENCIAS) break;
    if (!elegidos.includes(c)) elegidos.push(c);
  }

  return {
    q,
    items: elegidos.sort((a, b) => a.p - b.p).map((c) => c.e),
    total: coinciden.length,
  };
}

/**
 * Parte `titulo` en [antes, coincidencia, después] según la primera aparición de `q`
 * (normalizada), comparando sin tildes pero devolviendo el texto original. `null` si no aparece.
 */
export function partirCoincidencia(titulo: string, q: string): [string, string, string] | null {
  if (!q) return null;
  const letras = Array.from(titulo);
  const planas = letras.map((c) => normalizar(c));
  const pos = planas.join("").indexOf(q);
  if (pos < 0) return null;

  let acumulado = 0;
  let ini = -1;
  let fin = -1;
  for (let i = 0; i < planas.length; i++) {
    if (ini < 0 && acumulado >= pos) ini = i;
    acumulado += planas[i].length;
    if (ini >= 0 && acumulado >= pos + q.length) {
      fin = i + 1;
      break;
    }
  }
  if (ini < 0 || fin < 0) return null;
  return [letras.slice(0, ini).join(""), letras.slice(ini, fin).join(""), letras.slice(fin).join("")];
}
