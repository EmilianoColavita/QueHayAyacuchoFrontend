// Índice de la búsqueda predictiva de la barra superior. Lo arma el servidor (la API se llama solo
// desde Next) y viaja liviano al navegador por GET /busqueda: solo lo que se muestra y el texto
// normalizado donde se busca. La lógica de las sugerencias está en lib/busqueda.ts.

import { cacheLife, cacheTag } from "next/cache";
import { getEventos, getLugares, type EventoResumen, type LugarResumen } from "@/lib/api";
import type { EntradaBusqueda } from "@/lib/busqueda";
import { formatearDia } from "@/lib/fechas";
import { normalizar } from "@/lib/formato";

/** Tope de la API (`size` 1–100): el índice toma los próximos 100 eventos. */
const EVENTOS_INDICE = 100;

export function armarIndice(eventos: EventoResumen[], lugares: LugarResumen[]): EntradaBusqueda[] {
  return [
    ...eventos.map((e) => ({
      tipo: "evento" as const,
      titulo: e.titulo,
      url: `/eventos/${e.slug}`,
      detalle: `${formatearDia(e.fechaInicio)} · ${e.lugar?.nombre ?? "Lugar a confirmar"}`,
      texto: normalizar([e.titulo, e.categoria.nombre, e.lugar?.nombre ?? ""].join(" ")),
    })),
    ...lugares.map((l) => ({
      tipo: "lugar" as const,
      titulo: l.nombre,
      url: `/lugares/${l.slug}`,
      detalle:
        l.cantidadProximosEventos > 0
          ? `Lugar · ${l.cantidadProximosEventos} ${l.cantidadProximosEventos === 1 ? "próximo" : "próximos"}`
          : "Lugar",
      texto: normalizar([l.nombre, l.direccion ?? ""].join(" ")),
    })),
  ];
}

/**
 * Índice cacheado como los eventos (5 minutos). Si el backend falla, devuelve lo que pudo (o una
 * lista vacía) con una vida corta: el buscador igual funciona, porque es un form GET a /agenda?q=.
 */
export async function getIndiceBusqueda(): Promise<EntradaBusqueda[]> {
  "use cache";
  cacheTag("eventos", "lugares");

  const [eventos, lugares] = await Promise.all([
    getEventos({ size: EVENTOS_INDICE }).then((p) => p.content).catch((error) => {
      console.error("[busqueda] No se pudieron cargar los eventos del índice:", error);
      return null;
    }),
    getLugares().catch((error) => {
      console.error("[busqueda] No se pudieron cargar los lugares del índice:", error);
      return null;
    }),
  ]);
  cacheLife(eventos && lugares ? { revalidate: 300 } : { stale: 30, revalidate: 60, expire: 300 });
  return armarIndice(eventos ?? [], lugares ?? []);
}
