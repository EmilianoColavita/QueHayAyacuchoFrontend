// Formateo de valores que no son fechas (ver lib/fechas.ts para fechas).

const numero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/**
 * Texto de la etiqueta de precio: "Gratis", "$5.000", o null si no hay dato
 * (precio null y no gratis → la UI decide, p. ej. no mostrar etiqueta).
 */
export function formatearPrecio(precio: number | null, gratis: boolean): string | null {
  if (gratis) return "Gratis";
  if (precio === null) return null;
  return `$${numero.format(precio)}`;
}

/** "Cómo llegar": googleMapsUrl si existe; si no, búsqueda por coordenadas; si no, por dirección. */
export function urlComoLlegar(lugar: {
  nombre: string;
  direccion: string | null;
  latitud: number | null;
  longitud: number | null;
  googleMapsUrl: string | null;
}): string | null {
  if (lugar.googleMapsUrl) return lugar.googleMapsUrl;
  const query =
    lugar.latitud !== null && lugar.longitud !== null
      ? `${lugar.latitud},${lugar.longitud}`
      : lugar.direccion
        ? `${lugar.nombre}, ${lugar.direccion}`
        : null;
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null;
}

/** Link a un perfil de Instagram. El backend siempre manda el usuario solo, sin @ ni URL. */
export function urlInstagram(usuario: string): string {
  return `https://instagram.com/${usuario}`;
}

/** Normaliza texto para búsquedas: minúsculas y sin tildes. */
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Párrafos de un texto plano del backend (separados por una o más líneas en blanco). */
export function parrafos(texto: string | null): string[] {
  if (!texto) return [];
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Recorta un texto a `max` caracteres sin cortar palabras, con "…" (p. ej. meta description). */
export function recortar(texto: string, max: number): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

/** "1 próximo evento", "5 próximos eventos" o "Sin eventos próximos". */
export function textoProximosEventos(n: number): string {
  if (n === 0) return "Sin eventos próximos";
  return n === 1 ? "1 próximo evento" : `${n} próximos eventos`;
}

/** "1 evento", "3 eventos". */
export function textoEventos(n: number): string {
  return n === 1 ? "1 evento" : `${n} eventos`;
}
