// Helpers de los espacios de publicidad (anuncios de comercios, marcados «Auspicia»).

import { cacheLife, cacheTag } from "next/cache";
import { getAnuncios, getPreciosPublicidad, type Anuncio, type Espacio, type PreciosPublicidad } from "@/lib/api";

/** Cada cuántos eventos va un anuncio ENTRE_EVENTOS. */
export const CADA_EVENTOS = 3;

/** Los anuncios nunca linkean directo al destino: pasan por /a/{id}, que cuenta el clic y redirige. */
export const urlAnuncio = (id: number) => `/a/${id}`;

/** `rel` de todo link a un anuncio: es publicidad (Google) y no se sigue para el rastreo. */
export const REL_ANUNCIO = "sponsored nofollow noopener";

/**
 * Anuncios de un espacio sin romper la página: si el backend falla, la página sale sin publicidad.
 * Los datos están cacheados 5 minutos: en la próxima revalidación se reintenta.
 */
export async function anunciosSeguros(espacio: Espacio, categoria?: string): Promise<Anuncio[]> {
  try {
    return await getAnuncios(espacio, categoria);
  } catch (error) {
    console.error(`[anuncios] No se pudieron cargar los anuncios ${espacio}${categoria ? ` (${categoria})` : ""}:`, error);
    return [];
  }
}

/**
 * Precios de /anunciar, o `null` si el backend no responde (la página invita a consultar por
 * WhatsApp). Cacheado: si falló (p. ej. en el build sin backend), se reintenta en un minuto en vez
 * de dejar la página sin precios durante horas.
 */
export async function preciosSeguros(): Promise<PreciosPublicidad | null> {
  "use cache";
  cacheTag("publicidad");
  try {
    const precios = await getPreciosPublicidad();
    cacheLife("hours");
    return precios;
  } catch (error) {
    console.error("[anuncios] No se pudieron cargar los precios:", error);
    cacheLife({ stale: 30, revalidate: 60, expire: 300 });
    return null;
  }
}

export type Item<T> = { tipo: "evento"; evento: T } | { tipo: "anuncio"; anuncio: Anuncio };

/**
 * Intercala un anuncio cada `cada` eventos, a lo largo de varios grupos (los días de la agenda),
 * contando los eventos de corrido. Cada anuncio se usa una sola vez (sin repetir) y nunca queda
 * al final de todo: solo va si después viene al menos otro evento.
 */
export function intercalarEnGrupos<G extends { eventos: unknown[] }>(
  grupos: G[],
  anuncios: Anuncio[],
  cada = CADA_EVENTOS,
): (G & { items: Item<G["eventos"][number]>[] })[] {
  type T = G["eventos"][number];
  const total = grupos.reduce((n, g) => n + g.eventos.length, 0);
  let vistos = 0;
  let siguiente = 0;
  return grupos.map((g) => {
    const items: Item<T>[] = [];
    for (const evento of g.eventos) {
      items.push({ tipo: "evento", evento });
      vistos++;
      if (vistos % cada === 0 && vistos < total && siguiente < anuncios.length) {
        items.push({ tipo: "anuncio", anuncio: anuncios[siguiente++] });
      }
    }
    return { ...g, items };
  });
}

/** Igual que `intercalarEnGrupos` para una lista sola. */
export function intercalar<T>(eventos: T[], anuncios: Anuncio[], cada = CADA_EVENTOS): Item<T>[] {
  return intercalarEnGrupos<{ eventos: T[] }>([{ eventos }], anuncios, cada)[0].items as Item<T>[];
}
