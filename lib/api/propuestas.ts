// POST /eventos/propuestas ("Publicá tu evento"). Solo servidor y sin caché: es una mutación.

import { apiBaseUrl, usarMocks } from "./client";
import type { ProblemDetail, PropuestaEvento, PropuestaRecibida } from "./types";

export type ResultadoPropuesta =
  | { ok: true; propuesta: PropuestaRecibida }
  | {
      ok: false;
      status: number;
      /** Mensaje en español, listo para mostrar. */
      detail: string;
      /** Errores por campo del back (400), con sus claves originales (`contactoEmail`, `lugar.nombre`…). */
      errores: Record<string, string>;
      /** Segundos para volver a intentar (429). */
      reintentarEn: number | null;
    };

const MENSAJE_OK = "¡Gracias! Recibimos tu evento. Lo vamos a revisar antes de publicarlo.";

/**
 * Manda la propuesta al back como multipart: `datos` (JSON) + `imagen` (opcional).
 * `ipCliente` va en X-Forwarded-For: el back limita las propuestas por IP y, sin esto,
 * contaría todas como si vinieran del servidor de Next.
 */
export async function enviarPropuesta(
  datos: PropuestaEvento,
  imagen: Blob | null,
  ipCliente: string | null,
): Promise<ResultadoPropuesta> {
  if (usarMocks()) return propuestaMock(datos, imagen);

  const cuerpo = new FormData();
  cuerpo.append("datos", new Blob([JSON.stringify(datos)], { type: "application/json" }));
  if (imagen) cuerpo.append("imagen", imagen, imagen instanceof File ? imagen.name : "imagen");

  const headers: Record<string, string> = { Accept: "application/json" };
  if (ipCliente) headers["X-Forwarded-For"] = ipCliente;

  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl()}/eventos/propuestas`, { method: "POST", body: cuerpo, headers, cache: "no-store" });
  } catch (causa) {
    console.error("No se pudo conectar con el backend para enviar la propuesta", causa);
    return error(503, "No pudimos conectarnos para enviar tu evento. Probá de nuevo en unos minutos.");
  }

  if (res.ok) return { ok: true, propuesta: (await res.json()) as PropuestaRecibida };

  let problema: Partial<ProblemDetail> | null = null;
  try {
    problema = (await res.json()) as Partial<ProblemDetail>;
  } catch {
    // cuerpo vacío o no-JSON
  }
  const reintentar = Number(res.headers.get("Retry-After"));
  const detail =
    res.status >= 500 || !problema?.detail
      ? res.status === 429
        ? "Mandaste muchos eventos seguidos. Probá de nuevo más tarde."
        : "Hubo un problema al enviar tu evento. Probá de nuevo en unos minutos."
      : problema.detail;
  if (res.status >= 500) console.error(`El backend respondió ${res.status} al enviar una propuesta`, problema);
  return {
    ...error(res.status, detail),
    errores: problema?.errores ?? {},
    reintentarEn: Number.isFinite(reintentar) && reintentar > 0 ? reintentar : null,
  };
}

function error(status: number, detail: string): Extract<ResultadoPropuesta, { ok: false }> {
  return { ok: false, status, detail, errores: {}, reintentarEn: null };
}

/** Con USE_MOCKS=true: simula la respuesta del back (un título con "error" fuerza un 400). */
async function propuestaMock(datos: PropuestaEvento, imagen: Blob | null): Promise<ResultadoPropuesta> {
  await new Promise((r) => setTimeout(r, 800));
  if (/\berror\b/i.test(datos.titulo)) {
    return {
      ...error(400, "El título no puede contener la palabra «error» (simulado con USE_MOCKS)."),
      errores: { titulo: "El título no puede contener la palabra «error» (simulado con USE_MOCKS)." },
    };
  }
  return {
    ok: true,
    propuesta: {
      id: Math.floor(Math.random() * 1000) + 1,
      titulo: datos.titulo,
      estado: "PENDIENTE",
      imagenUrl: imagen ? "https://images.unsplash.com/photo-1501386761578-eac5c94b800a" : null,
      mensaje: MENSAJE_OK,
    },
  };
}
