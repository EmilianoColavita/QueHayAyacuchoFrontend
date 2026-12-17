"use server";

import { headers } from "next/headers";
import { enviarPropuesta, getCategorias } from "@/lib/api";
import type { LugarPropuesto } from "@/lib/api";
import {
  armarPropuesta,
  campoDelBackend,
  validarImagen,
  validarPropuesta,
  VALORES_INICIALES,
  type Errores,
  type EstadoLugar,
  type ValoresPropuesta,
} from "@/lib/propuesta";

export type RespuestaPublicar =
  | { ok: true; mensaje: string }
  | {
      ok: false;
      /** Mensaje general, listo para mostrar. */
      mensaje: string;
      /** Errores por campo del formulario (vacío si el error no es de un campo). */
      errores: Errores;
    };

/**
 * Recibe el formulario de "Publicá tu evento" y lo manda al back.
 * FormData: `valores` (JSON de ValoresPropuesta), `lugar` (JSON de EstadoLugar), `imagen` (opcional).
 *
 * Se revalida acá porque una Server Action se puede llamar sin pasar por la UI.
 */
export async function publicarEvento(formData: FormData): Promise<RespuestaPublicar> {
  const valores = leerValores(formData.get("valores"));
  const lugar = leerLugar(formData.get("lugar"));
  const archivo = formData.get("imagen");
  const imagen = archivo instanceof File && archivo.size > 0 ? archivo : null;
  if (!valores) return { ok: false, mensaje: "No pudimos leer el formulario. Recargá la página y probá de nuevo.", errores: {} };

  let categorias: string[] | undefined;
  try {
    categorias = (await getCategorias()).map((c) => c.slug);
  } catch {
    // Si no se pueden traer, que valide el back.
  }
  const errores = validarPropuesta(valores, lugar, { ahora: new Date(), lugarObligatorio: false, categorias });
  const errorImagen = imagen ? validarImagen(imagen) : null;
  if (errorImagen) errores.imagen = errorImagen;
  if (Object.keys(errores).length > 0) {
    return { ok: false, mensaje: "Hay datos para corregir.", errores };
  }

  const resultado = await enviarPropuesta(armarPropuesta(valores, lugar), imagen, await ipCliente());
  if (resultado.ok) return { ok: true, mensaje: resultado.propuesta.mensaje };

  const porCampo: Errores = {};
  for (const [clave, mensaje] of Object.entries(resultado.errores)) {
    const campo = campoDelBackend(clave);
    if (campo && !porCampo[campo]) porCampo[campo] = mensaje;
  }
  // Imagen de más de 5 MB: el back responde 413 (o lo corta el proxy sin cuerpo).
  if (resultado.status === 413 && !porCampo.imagen) porCampo.imagen = "La imagen no puede superar los 5 MB.";
  return { ok: false, mensaje: resultado.detail, errores: porCampo };
}

/** IP real del navegador, tal como la dejó el proxy (Traefik en Dokploy) en X-Forwarded-For. */
async function ipCliente(): Promise<string | null> {
  const h = await headers();
  return h.get("x-forwarded-for")?.trim() || h.get("x-real-ip")?.trim() || null;
}

// ── Lectura defensiva del FormData ──────────────────────────────────────────

function parsear(valor: FormDataEntryValue | null): Record<string, unknown> | null {
  if (typeof valor !== "string") return null;
  try {
    const json: unknown = JSON.parse(valor);
    return json && typeof json === "object" && !Array.isArray(json) ? (json as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function leerValores(valor: FormDataEntryValue | null): ValoresPropuesta | null {
  const json = parsear(valor);
  if (!json) return null;
  const resultado = { ...VALORES_INICIALES };
  for (const clave of Object.keys(VALORES_INICIALES) as (keyof ValoresPropuesta)[]) {
    const dato = json[clave];
    if (typeof VALORES_INICIALES[clave] === "boolean") {
      (resultado as Record<string, unknown>)[clave] = dato === true;
    } else {
      (resultado as Record<string, unknown>)[clave] = typeof dato === "string" ? dato : "";
    }
  }
  // Fechas y horas con el formato de los inputs nativos; si no, se descartan y valida como vacías.
  for (const clave of ["fechaInicio", "fechaFin"] as const) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(resultado[clave])) resultado[clave] = "";
  }
  for (const clave of ["horaInicio", "horaFin"] as const) {
    if (!/^\d{2}:\d{2}$/.test(resultado[clave])) resultado[clave] = "";
  }
  return resultado;
}

function leerLugar(valor: FormDataEntryValue | null): EstadoLugar {
  const json = parsear(valor);
  if (json?.tipo === "sin-definir") return { tipo: "sin-definir" };
  const l = json?.tipo === "elegido" && json.lugar && typeof json.lugar === "object" ? (json.lugar as Record<string, unknown>) : null;
  if (!l || typeof l.googlePlaceId !== "string" || !l.googlePlaceId || typeof l.nombre !== "string" || !l.nombre.trim()) {
    return { tipo: "vacio" };
  }
  const texto = (x: unknown) => (typeof x === "string" && x.trim() ? x.trim() : null);
  const numero = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  const lugar: LugarPropuesto = {
    googlePlaceId: l.googlePlaceId,
    nombre: l.nombre.trim(),
    direccion: texto(l.direccion),
    latitud: numero(l.latitud),
    longitud: numero(l.longitud),
    googleMapsUrl: texto(l.googleMapsUrl),
  };
  return { tipo: "elegido", lugar };
}
