import { getEventosCuando } from "@/lib/api";
import type { Cuando } from "@/lib/fechas";
import { CUANDO_POR_DEFECTO } from "@/lib/site";

/**
 * Fecha con la que abre la agenda sin ?cuando= (ni día ni búsqueda): la primera opción de
 * CUANDO_POR_DEFECTO que tenga eventos (con la categoría elegida, si hay). Las consultas están
 * cacheadas; si el backend falla, la primera opción.
 */
export async function cuandoPorDefecto(categoria?: string | null): Promise<Cuando> {
  for (const c of CUANDO_POR_DEFECTO) {
    try {
      const { totalElements } = await getEventosCuando(c, { size: 1, ...(categoria ? { categoria } : {}) });
      if (totalElements > 0) return c;
    } catch (error) {
      console.error(`[agenda] No se pudo ver si hay eventos para «${c}»:`, error);
      break;
    }
  }
  return CUANDO_POR_DEFECTO[0];
}
