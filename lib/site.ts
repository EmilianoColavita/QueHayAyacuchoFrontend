/** Configuración global del sitio. */
export const site = {
  nombre: "Que hay Ayacucho",
  descripcion:
    "Agenda cultural de Ayacucho, provincia de Buenos Aires: eventos, shows, ferias, teatro, deportes, actividades infantiles y gastronomía. Enterate qué hay hoy, este finde o este mes.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  // TODO: confirmar cuenta real de Instagram y link del grupo/canal de WhatsApp.
  instagram: "https://www.instagram.com/quehayayacucho",
  whatsapp: "https://wa.me/",
  contacto: "mailto:hola@quehayayacucho.com.ar",
} as const;

/** Navegación principal (header y menú mobile). Maqueta v2: sólo Agenda y Lugares, pegados al logo. */
export const navegacion = [
  { href: "/agenda", label: "Agenda" },
  { href: "/lugares", label: "Lugares" },
] as const;
