// Reglas del formulario "Publicá tu evento". Sin dependencias de React ni del servidor:
// lo usan el formulario (validación en el navegador) y la Server Action (revalida antes de
// mandar al backend, porque cualquiera puede invocarla sin pasar por la UI).
//
// El backend vuelve a validar todo y responde 400 con `errores: { campo: mensaje }`;
// `campoDelBackend()` traduce esas claves a los campos de este formulario.

import { diaISO, isoAyacucho, sumarDias } from "@/lib/fechas";
import type { DiaISO, FechaISO, LugarPropuesto, PropuestaEvento } from "@/lib/api/types";

export const MAX_TITULO = 120;
export const MIN_TITULO = 5;
export const MAX_DESCRIPCION = 1000;
export const MAX_NOMBRE = 120;
export const MAX_LINK = 500;
export const MAX_IMAGEN_BYTES = 5 * 1024 * 1024;
export const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"] as const;

/** Lo que se carga a mano en el formulario (todo texto, como en los inputs). */
export interface ValoresPropuesta {
  titulo: string;
  categoria: string;
  descripcion: string;
  fechaInicio: DiaISO | "";
  horaInicio: string;
  horaAConfirmar: boolean;
  fechaFin: DiaISO | "";
  horaFin: string;
  gratis: boolean;
  precio: string;
  linkEntradas: string;
  organizador: string;
  instagram: string;
  email: string;
}

export const VALORES_INICIALES: ValoresPropuesta = {
  titulo: "",
  categoria: "",
  descripcion: "",
  fechaInicio: "",
  horaInicio: "",
  horaAConfirmar: false,
  fechaFin: "",
  horaFin: "",
  gratis: false,
  precio: "",
  linkEntradas: "",
  organizador: "",
  instagram: "",
  email: "",
};

/**
 * Estado del lugar. Está aislado del resto (ver components/publicar/CampoLugar.tsx) para poder
 * cambiar la forma de elegirlo sin tocar el formulario.
 * - `elegido`: un Place de Google Maps.
 * - `sin-definir`: quien publica marcó que todavía no hay lugar → se manda `lugar: null`.
 * - `vacio`: no eligió nada todavía.
 */
export type EstadoLugar =
  | { tipo: "vacio" }
  | { tipo: "sin-definir" }
  | { tipo: "elegido"; lugar: LugarPropuesto };

export type CampoPropuesta = keyof ValoresPropuesta | "imagen" | "lugar";

export type Errores = Partial<Record<CampoPropuesta, string>>;

/** Rótulos para el resumen de errores, en el orden en que aparecen en el formulario. */
export const ROTULOS: Record<Exclude<CampoPropuesta, "horaAConfirmar" | "gratis">, string> = {
  titulo: "Título",
  categoria: "Categoría",
  descripcion: "Descripción",
  imagen: "Imagen",
  fechaInicio: "Fecha de inicio",
  horaInicio: "Hora de inicio",
  fechaFin: "Fecha de fin",
  horaFin: "Hora de fin",
  lugar: "Lugar",
  precio: "Precio",
  linkEntradas: "Link de entradas",
  organizador: "Organizador",
  instagram: "Instagram",
  email: "Email",
};

// ── Normalizaciones ─────────────────────────────────────────────────────────

/** Acepta "@usuario", "instagram.com/usuario/" o la URL completa y devuelve solo el usuario. */
export function normalizarInstagram(valor: string): string {
  return (
    valor
      .trim()
      .replace(/^https?:\/\//i, "")
      .replace(/^(www\.)?instagram\.com\//i, "")
      .replace(/^@+/, "")
      .split(/[/?#]/)[0] ?? ""
  ).trim();
}

/** Precio en pesos enteros: acepta "5000" o "5.000" (punto de miles). */
export function leerPrecio(valor: string): { valor: number } | { error: string } {
  const t = valor.replace(/[\s$]/g, "");
  if (/,/.test(t) || /^\d+\.\d{1,2}$/.test(t)) {
    return { error: "Poné el precio en pesos enteros, sin centavos (ej.: 5.000)." };
  }
  if (!/^\d+$|^\d{1,3}(\.\d{3})+$/.test(t)) return { error: "Poné el precio solo con números (ej.: 5.000)." };
  const n = Number(t.replace(/\./g, ""));
  if (n <= 0) return { error: "El precio tiene que ser mayor a cero. Si es sin cargo, marcá «Es gratis»." };
  if (n >= 1e10) return { error: "Revisá el precio: es demasiado alto." };
  return { valor: n };
}

/** Bytes en texto: "820 KB", "4,2 MB". */
export function formatearPeso(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

/** Error de la imagen elegida, o null si sirve. Se valida el tipo declarado; el back valida el contenido. */
export function validarImagen(archivo: { type: string; size: number }): string | null {
  if (!(TIPOS_IMAGEN as readonly string[]).includes(archivo.type)) {
    return "El archivo tiene que ser una imagen JPG, PNG o WebP.";
  }
  if (archivo.size > MAX_IMAGEN_BYTES) {
    return `La imagen pesa ${formatearPeso(archivo.size)}. El máximo es 5 MB.`;
  }
  return null;
}

// ── Fechas ──────────────────────────────────────────────────────────────────

/**
 * Inicio y fin (ISO con offset de Ayacucho) a partir de los inputs de fecha y hora.
 * - Hora a confirmar: el día completo (el back igual lo guarda de 00:00 a 23:59).
 * - Hora de fin sin fecha de fin: mismo día; si es anterior al inicio, cruza la medianoche
 *   (una peña de 21:00 a 01:00).
 * - Fecha de fin sin hora: hasta las 23:59 de ese día.
 */
export function rangoPropuesta(v: ValoresPropuesta): { inicio: FechaISO; fin: FechaISO | null } | null {
  if (!v.fechaInicio) return null;
  if (v.horaAConfirmar) {
    return { inicio: isoAyacucho(v.fechaInicio, "00:00"), fin: isoAyacucho(v.fechaInicio, "23:59") };
  }
  if (!v.horaInicio) return null;
  const inicio = isoAyacucho(v.fechaInicio, v.horaInicio);
  if (!v.fechaFin && !v.horaFin) return { inicio, fin: null };

  let diaFin = v.fechaFin || v.fechaInicio;
  if (!v.fechaFin && v.horaFin <= v.horaInicio) diaFin = sumarDias(v.fechaInicio, 1);
  return { inicio, fin: isoAyacucho(diaFin, v.horaFin || "23:59") };
}

// ── Validación ──────────────────────────────────────────────────────────────

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LINK = /^https?:\/\/[^\s.]+\.\S+$/i;
const USUARIO_INSTAGRAM = /^[a-zA-Z0-9._]{1,30}$/;

/**
 * Valida lo cargado y devuelve `{ campo: mensaje }`, con la misma forma que `errores` del
 * ProblemDetail del back. `ahora` se pasa desde afuera para no depender del reloj acá.
 */
export function validarPropuesta(
  v: ValoresPropuesta,
  lugar: EstadoLugar,
  opciones: { ahora: Date; lugarObligatorio: boolean; categorias?: readonly string[] },
): Errores {
  const err: Errores = {};
  const t = v.titulo.trim();
  if (!t) err.titulo = "Poné un título para tu evento.";
  else if (t.length < MIN_TITULO) err.titulo = `El título es muy corto: usá al menos ${MIN_TITULO} letras.`;
  else if (t.length > MAX_TITULO) err.titulo = `El título puede tener hasta ${MAX_TITULO} caracteres.`;
  else if (!/[\p{L}\p{N}]/u.test(t)) err.titulo = "El título tiene que tener letras o números.";

  if (!v.categoria) err.categoria = "Elegí una categoría.";
  else if (opciones.categorias && !opciones.categorias.includes(v.categoria)) err.categoria = "Elegí una categoría de la lista.";

  if (v.descripcion.length > MAX_DESCRIPCION) {
    err.descripcion = `La descripción puede tener hasta ${MAX_DESCRIPCION} caracteres.`;
  }

  const hoy = diaISO(opciones.ahora);
  if (!v.fechaInicio) err.fechaInicio = "Elegí la fecha del evento.";
  else if (v.fechaInicio < hoy) err.fechaInicio = "La fecha no puede ser anterior a hoy.";
  if (!v.horaAConfirmar && !v.horaInicio) err.horaInicio = "Poné la hora o marcá «Hora a confirmar».";

  if (!v.horaAConfirmar && v.fechaFin && v.fechaInicio && v.fechaFin < v.fechaInicio) {
    err.fechaFin = "La fecha de fin tiene que ser igual o posterior al inicio.";
  } else if (
    !v.horaAConfirmar &&
    v.fechaFin &&
    v.fechaFin === v.fechaInicio &&
    v.horaFin &&
    v.horaInicio &&
    v.horaFin <= v.horaInicio
  ) {
    err.horaFin = "La hora de fin tiene que ser posterior a la de inicio.";
  }

  // El back no acepta eventos que ya terminaron (p. ej. hoy a una hora que ya pasó).
  const rango = rangoPropuesta(v);
  if (rango && !err.fechaInicio && !err.horaInicio && !err.fechaFin && !err.horaFin) {
    const termina = new Date(rango.fin ?? rango.inicio).getTime();
    if (termina < opciones.ahora.getTime()) {
      err[v.horaAConfirmar ? "fechaInicio" : "horaInicio"] = "Ese horario ya pasó: revisá la fecha y la hora.";
    }
  }

  if (opciones.lugarObligatorio && lugar.tipo === "vacio") {
    err.lugar = "Buscá el lugar y elegilo de la lista, o marcá «Todavía no está definido».";
  }

  if (!v.gratis && v.precio.trim() !== "") {
    const p = leerPrecio(v.precio);
    if ("error" in p) err.precio = p.error;
  }

  const link = v.linkEntradas.trim();
  if (link && (!LINK.test(link) || link.length > MAX_LINK)) {
    err.linkEntradas = "El link tiene que empezar con https:// (ej.: https://entradas.com/mi-evento).";
  }

  const org = v.organizador.trim();
  const ig = normalizarInstagram(v.instagram);
  if (org.length > MAX_NOMBRE) err.organizador = `El nombre puede tener hasta ${MAX_NOMBRE} caracteres.`;
  if (ig && !USUARIO_INSTAGRAM.test(ig)) {
    err.instagram = "El usuario de Instagram solo puede tener letras, números, puntos y guiones bajos.";
  } else if (ig && !org) {
    err.organizador = "Poné el nombre del organizador para acompañar el Instagram.";
  }

  const email = v.email.trim();
  if (!email) err.email = "Dejanos un email para avisarte cuando lo revisemos.";
  else if (!EMAIL.test(email) || email.length > 255) {
    err.email = "Revisá el email: parece que le falta algo (ej.: nombre@correo.com).";
  }
  return err;
}

// ── Armado del JSON para el back ────────────────────────────────────────────

const textoONulo = (s: string) => (s.trim() === "" ? null : s.trim());

/** Arma la parte `datos` del multipart. Supone que `validarPropuesta` no dio errores. */
export function armarPropuesta(v: ValoresPropuesta, lugar: EstadoLugar): PropuestaEvento {
  const rango = rangoPropuesta(v);
  if (!rango) throw new Error("Faltan la fecha o la hora de inicio");
  const precio = !v.gratis && v.precio.trim() !== "" ? leerPrecio(v.precio) : null;
  const org = v.organizador.trim();
  return {
    titulo: v.titulo.trim(),
    descripcion: textoONulo(v.descripcion),
    fechaInicio: rango.inicio,
    fechaFin: v.horaAConfirmar ? null : rango.fin,
    horaAConfirmar: v.horaAConfirmar,
    precio: precio && "valor" in precio ? precio.valor : null,
    gratis: v.gratis,
    linkEntradas: textoONulo(v.linkEntradas),
    categoria: v.categoria,
    lugar: lugar.tipo === "elegido" ? lugar.lugar : null,
    organizador: org ? { nombre: org, instagram: normalizarInstagram(v.instagram) || null } : null,
    contactoEmail: v.email.trim(),
  };
}

/**
 * Clave de `errores` del back → campo del formulario. Las de fechas sin hora a confirmar
 * caen en la fecha, que es donde está el dato que hay que corregir.
 */
export function campoDelBackend(clave: string): CampoPropuesta | null {
  if (clave === "contactoEmail") return "email";
  if (clave === "organizador.instagram") return "instagram";
  if (clave === "organizador" || clave.startsWith("organizador.")) return "organizador";
  if (clave === "lugar" || clave.startsWith("lugar.")) return "lugar";
  if (clave in ROTULOS) return clave as CampoPropuesta;
  return null;
}
