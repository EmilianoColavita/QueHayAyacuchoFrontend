// Lógica de la ficha de evento (sin JSX): textos para SEO, JSON-LD schema.org/Event,
// link para compartir por WhatsApp y archivo .ics para "Agregar al calendario".

import type { EventoDetalle, EventoResumen, FechaISO } from "@/lib/api/types";
import { ZONA, diaISO, formatearDia, formatearRangoEvento, sumarDias } from "@/lib/fechas";
import { formatearPrecio, urlInstagram } from "@/lib/formato";
import { site } from "@/lib/site";

export const urlEvento = (slug: string) => `/eventos/${encodeURIComponent(slug)}`;
export const urlCalendario = (slug: string) => `${urlEvento(slug)}/calendario`;
export const urlAbsoluta = (ruta: string) => new URL(ruta, site.url).toString();

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const UN_DIA_MS = 24 * 60 * 60 * 1000;

/** "Consultar precio" cuando no hay precio y no es gratis. */
export const textoPrecio = (e: Pick<EventoResumen, "precio" | "gratis">) =>
  formatearPrecio(e.precio, e.gratis) ?? "Consultar precio";

/** Bajada del renglón de precio en la ficha. */
export function detallePrecio(e: Pick<EventoResumen, "precio" | "gratis">): string {
  if (e.gratis) return "Entrada libre y gratuita";
  if (e.precio === null) return "Consultá el valor con el organizador";
  return "Entrada general";
}

/**
 * Fecha de la ficha en dos renglones: { titulo: "Sábado 13 de diciembre", sub: "21:00 a 01:00" }.
 * Con hora a confirmar, `sub` es "Hora a confirmar" (nunca "00:00").
 */
export function fechaFicha(e: Pick<EventoResumen, "fechaInicio" | "fechaFin" | "horaAConfirmar">) {
  const rango = formatearRangoEvento(e);
  const [titulo, sub] = rango.split(" · ");
  return { titulo: mayuscula(titulo), sub: sub ?? null };
}

/** Título para <title> y Open Graph: "Peña folklórica · sábado 13 de diciembre en Ayacucho". */
export function tituloSeo(e: Pick<EventoResumen, "titulo" | "fechaInicio">): string {
  return `${e.titulo} · ${formatearDia(e.fechaInicio)} en Ayacucho`;
}

/** Meta description (≤ 160 caracteres): fecha, lugar, precio y el comienzo de la descripción. */
export function descripcionSeo(e: EventoDetalle): string {
  const texto = [
    `${e.titulo}: ${formatearRangoEvento(e)}`,
    e.lugar ? `en ${e.lugar.nombre}, Ayacucho.` : "en Ayacucho.",
    `${textoPrecio(e)}.`,
    e.descripcion ?? "",
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return texto.length > 160 ? `${texto.slice(0, 157).trimEnd()}…` : texto;
}

/** Link "Compartir por WhatsApp" con el título, la fecha y la URL de la ficha. */
export function urlCompartirWhatsapp(e: Pick<EventoResumen, "titulo" | "slug" | "fechaInicio" | "fechaFin" | "horaAConfirmar">) {
  const texto = `${e.titulo} — ${formatearRangoEvento(e)}\n${urlAbsoluta(urlEvento(e.slug))}`;
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}

/** Embed de OpenStreetMap (sin API key) centrado en el lugar, o null sin coordenadas. */
export function urlMapaEmbed(lugar: { latitud: number | null; longitud: number | null }): string | null {
  const { latitud: lat, longitud: lng } = lugar;
  if (lat === null || lng === null) return null;
  const d = 0.006;
  const bbox = [lng - d, lat - d * 0.75, lng + d, lat + d * 0.75].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
}

// ── JSON-LD ─────────────────────────────────────────────────────────────────

const DIRECCION_AYACUCHO = {
  "@type": "PostalAddress",
  addressLocality: "Ayacucho",
  addressRegion: "Buenos Aires",
  addressCountry: "AR",
} as const;

/** Fecha para schema.org: con hora a confirmar va solo el día (nunca "T00:00"). */
const fechaSchema = (fecha: FechaISO, horaAConfirmar: boolean) => (horaAConfirmar ? diaISO(fecha) : fecha);

/** JSON-LD schema.org/Event de la ficha (https://developers.google.com/search/docs/appearance/structured-data/event). */
export function jsonLdEvento(e: EventoDetalle) {
  const url = urlAbsoluta(urlEvento(e.slug));

  const location = e.lugar
    ? {
        "@type": "Place",
        name: e.lugar.nombre,
        address: { ...DIRECCION_AYACUCHO, ...(e.lugar.direccion ? { streetAddress: e.lugar.direccion } : {}) },
        ...(e.lugar.latitud !== null && e.lugar.longitud !== null
          ? { geo: { "@type": "GeoCoordinates", latitude: e.lugar.latitud, longitude: e.lugar.longitud } }
          : {}),
        url: urlAbsoluta(`/lugares/${encodeURIComponent(e.lugar.slug)}`),
      }
    : { "@type": "Place", name: "Ayacucho (lugar a confirmar)", address: DIRECCION_AYACUCHO };

  const offers =
    e.gratis || e.precio !== null
      ? {
          "@type": "Offer",
          price: e.gratis ? 0 : e.precio,
          priceCurrency: "ARS",
          availability: "https://schema.org/InStock",
          url: e.linkEntradas ?? url,
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.titulo,
    url,
    startDate: fechaSchema(e.fechaInicio, e.horaAConfirmar),
    ...(e.fechaFin ? { endDate: fechaSchema(e.fechaFin, e.horaAConfirmar) } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location,
    ...(e.imagenUrl ? { image: [e.imagenUrl] } : {}),
    ...(e.descripcion ? { description: e.descripcion } : {}),
    ...(offers ? { offers } : {}),
    isAccessibleForFree: e.gratis,
    ...(e.organizador
      ? {
          organizer: {
            "@type": "Organization",
            name: e.organizador.nombre,
            ...(e.organizador.instagram ? { url: urlInstagram(e.organizador.instagram) } : {}),
          },
        }
      : {}),
  };
}

/** Migas para Google: Agenda › Categoría › Evento. */
export function jsonLdMigas(e: Pick<EventoResumen, "titulo" | "slug" | "categoria">) {
  const items = [
    { nombre: "Agenda", url: urlAbsoluta("/agenda") },
    { nombre: e.categoria.nombre, url: urlAbsoluta(`/agenda?categoria=${encodeURIComponent(e.categoria.slug)}`) },
    { nombre: e.titulo, url: urlAbsoluta(urlEvento(e.slug)) },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.nombre, item: it.url })),
  };
}

/** Serializa JSON-LD para un <script>: escapa "<" para que un texto no pueda cerrar la etiqueta. */
export const serializarJsonLd = (dato: unknown) => JSON.stringify(dato).replace(/</g, "\\u003c");

// ── .ics ────────────────────────────────────────────────────────────────────

const fmtIcs = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** "20261213T210000" en hora de Ayacucho. */
function icsFechaHora(fecha: FechaISO): string {
  const p = Object.fromEntries(fmtIcs.formatToParts(new Date(fecha)).map((x) => [x.type, x.value]));
  return `${p.year}${p.month}${p.day}T${p.hour}${p.minute}${p.second}`;
}

const icsDia = (dia: string) => dia.replaceAll("-", "");
const icsTexto = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Corta las líneas a 75 octetos como pide RFC 5545 (aprox. por caracteres). */
const plegar = (linea: string) => linea.match(/.{1,73}/gu)?.join("\r\n ") ?? linea;

/**
 * Archivo .ics del evento, en hora de Argentina. Con hora a confirmar va como evento de
 * día completo (nunca a las 00:00). `generado` es el DTSTAMP (instante de creación).
 */
export function generarIcs(e: EventoDetalle, generado: Date): string {
  const url = urlAbsoluta(urlEvento(e.slug));
  const dtstamp = generado.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Que hay Ayacucho//Agenda//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    `TZID:${ZONA}`,
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:-0300",
    "TZOFFSETTO:-0300",
    "TZNAME:-03",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${e.slug}@quehayayacucho`,
    `DTSTAMP:${dtstamp}`,
  ];

  if (e.horaAConfirmar) {
    const ini = diaISO(e.fechaInicio);
    const fin = diaISO(e.fechaFin ?? e.fechaInicio);
    lineas.push(`DTSTART;VALUE=DATE:${icsDia(ini)}`, `DTEND;VALUE=DATE:${icsDia(sumarDias(fin, 1))}`);
  } else {
    lineas.push(`DTSTART;TZID=${ZONA}:${icsFechaHora(e.fechaInicio)}`);
    // Sin fecha de fin, se agenda de 2 horas para que el calendario muestre un bloque razonable.
    const fin = e.fechaFin ?? new Date(new Date(e.fechaInicio).getTime() + UN_DIA_MS / 12).toISOString();
    lineas.push(`DTEND;TZID=${ZONA}:${icsFechaHora(fin)}`);
  }

  lineas.push(`SUMMARY:${icsTexto(e.titulo)}`);
  if (e.lugar) {
    lineas.push(`LOCATION:${icsTexto([e.lugar.nombre, e.lugar.direccion].filter(Boolean).join(", "))}`);
  }
  const descripcion = [e.descripcion, e.horaAConfirmar ? "Hora a confirmar." : null, url].filter(Boolean).join("\n\n");
  lineas.push(`DESCRIPTION:${icsTexto(descripcion)}`, `URL:${url}`, "END:VEVENT", "END:VCALENDAR");

  return lineas.map(plegar).join("\r\n") + "\r\n";
}
