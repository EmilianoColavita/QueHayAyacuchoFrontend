// Helpers de los espacios de publicidad (anuncios de comercios, marcados «Auspicia»).

import { cacheLife, cacheTag } from "next/cache";
import { getAnuncios, getPreciosPublicidad, type Anuncio, type Espacio, type PreciosPublicidad } from "@/lib/api";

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
