// Lógica de lugares que no depende de la vista.

import type { EventoResumen, LugarResumen } from "@/lib/api/types";

/**
 * Próximos eventos de cada lugar (por slug), a partir de un listado de eventos ordenado
 * por fecha. Se queda con los primeros `porLugar` de cada uno.
 */
export function proximosPorLugar(
  eventos: readonly EventoResumen[],
  porLugar: number,
): Map<string, EventoResumen[]> {
  const mapa = new Map<string, EventoResumen[]>();
  for (const e of eventos) {
    if (!e.lugar) continue;
    const lista = mapa.get(e.lugar.slug) ?? [];
    if (lista.length < porLugar) lista.push(e);
    mapa.set(e.lugar.slug, lista);
  }
  return mapa;
}

/** Los lugares con más próximos eventos primero; a igual cantidad, por nombre. */
export function ordenarPorActividad(lugares: readonly LugarResumen[]): LugarResumen[] {
  return [...lugares].sort(
    (a, b) => b.cantidadProximosEventos - a.cantidadProximosEventos || a.nombre.localeCompare(b.nombre, "es"),
  );
}

/** Total de próximos eventos sumando todos los lugares. */
export function totalProximosEventos(lugares: readonly LugarResumen[]): number {
  return lugares.reduce((total, l) => total + l.cantidadProximosEventos, 0);
}

/** URL del embed de OpenStreetMap centrado en el lugar, o null si no hay coordenadas. */
export function mapaEmbed(lugar: { latitud: number | null; longitud: number | null }): {
  embed: string;
  grande: string;
} | null {
  const { latitud: lat, longitud: lng } = lugar;
  if (lat === null || lng === null) return null;
  const dLat = 0.004;
  const dLng = 0.006;
  const bbox = [lng - dLng, lat - dLat, lng + dLng, lat + dLat].map((n) => n.toFixed(5)).join(",");
  return {
    embed: `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`,
    grande: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`,
  };
}
