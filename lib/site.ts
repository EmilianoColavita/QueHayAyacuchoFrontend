import type { Cuando } from "@/lib/fechas";

/** Configuración global del sitio. */
export const site = {
  nombre: "Que hay Ayacucho",
  descripcion:
    "Agenda cultural de Ayacucho, provincia de Buenos Aires: eventos, shows, ferias, teatro, deportes, gastronomía y mucho más. Enterate qué hay hoy, este finde o este mes.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // TODO: confirmar cuenta real de Instagram y link del grupo/canal de WhatsApp.
  instagram: "https://www.instagram.com/quehayayacucho",
  whatsapp: "https://wa.me/",
  contacto: "mailto:hola@quehayayacucho.com.ar",
  // TODO: número de WhatsApp del equipo (solo dígitos, con 549 + característica, p. ej. 5492296…).
  // Vacío, wa.me abre el selector de contactos de WhatsApp con el mensaje armado.
  whatsappEquipo: "",
  /** Empresa dueña del sitio (footer: «Un proyecto de Sintelnet»). TODO: URL y logo cuando los tengamos. */
  empresa: { nombre: "Sintelnet", url: null as string | null },
} as const;

/** Chat de WhatsApp con el equipo, con el mensaje ya escrito ("Sumá tu evento", "Anunciá tu comercio"). */
export const urlWhatsappEquipo = (mensaje: string) =>
  `https://wa.me/${site.whatsappEquipo}?text=${encodeURIComponent(mensaje)}`;

/** Navegación principal (header y menú mobile). Maqueta v2: sólo Agenda y Lugares, pegados al logo. */
export const navegacion = [
  { href: "/agenda", label: "Agenda" },
  { href: "/lugares", label: "Lugares" },
] as const;

/**
 * Con qué fecha abren la home y la agenda sin ?cuando=: la primera opción de la lista que tenga
 * eventos (si ninguna tiene, la primera). Hoy, con pocos eventos cargados, el owner prefiere
 * «Mes» y, si el mes ya no tiene nada, «Más adelante». Para volver a Hoy cuando haya más
 * eventos: ["hoy", "manana", "finde"].
 */
export const CUANDO_POR_DEFECTO: readonly [Cuando, ...Cuando[]] = ["mes", "mas-adelante"];
