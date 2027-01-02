// Datos del calendario de la home y de la agenda (los días con eventos de cada mes).

import { getEventos, type DiaISO } from "@/lib/api";
import { diasConEventos, mesesDelCalendario, type MesCalendario } from "@/lib/agenda";

/** Meses que se pueden recorrer en el calendario (el de hoy y los dos siguientes). */
export const MESES_CALENDARIO = 3;

/**
 * Días con eventos de cada mes del calendario (con la categoría elegida por URL, si hay).
 * Una consulta cacheada por mes, de hasta 100 eventos: alcanza para marcar los días de una
 * ciudad como Ayacucho. Si el backend falla, el mes queda sin días marcados.
 */
export async function getMesesCalendario(hoy: DiaISO, categoria: string | null = null): Promise<MesCalendario[]> {
  return Promise.all(
    mesesDelCalendario(hoy, MESES_CALENDARIO).map(async ({ mes, desde, hasta }) => {
      try {
        const pagina = await getEventos({ desde, hasta, categoria: categoria ?? undefined, size: 100 });
        return { mes, dias: diasConEventos(pagina.content, { desde, hasta }) };
      } catch (error) {
        console.error(`[calendario] No se pudieron cargar los días con eventos de ${mes}:`, error);
        return { mes, dias: [] };
      }
    }),
  );
}
