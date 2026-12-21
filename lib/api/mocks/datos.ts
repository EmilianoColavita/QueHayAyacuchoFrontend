// Datos de prueba realistas de Ayacucho. Las fechas se generan relativas a "ahora"
// (de hoy a +4 semanas), con varios eventos en el próximo finde.
// Algunas imágenes van en null a propósito, como devuelve hoy el backend.

import { diaISO, isoAyacucho as iso, rangoCuando, sumarDias } from "@/lib/fechas";
import type { Categoria, EventoDetalle, LugarDetalle, NoticiaDetalle } from "../types";

const img = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const categoriasMock: Categoria[] = [
  { id: 1, slug: "musica", nombre: "Música", icono: "music" },
  { id: 2, slug: "teatro", nombre: "Teatro", icono: "drama" },
  { id: 3, slug: "ferias", nombre: "Ferias", icono: "store" },
  { id: 4, slug: "deportes", nombre: "Deportes", icono: "trophy" },
  { id: 6, slug: "gastronomia", nombre: "Gastronomía", icono: "utensils" },
  // Flyway V6 del backend: «Infantil» pasó a «Otros» (lo que no entra en las demás).
  { id: 7, slug: "otros", nombre: "Otros", icono: "sparkles" },
];

const cat = (slug: string) => {
  const { id: _id, ...ref } = categoriasMock.find((c) => c.slug === slug)!;
  return ref;
};

type LugarBase = Omit<LugarDetalle, "proximosEventos" | "cantidadProximosEventos">;

export const lugaresMock: LugarBase[] = [
  {
    id: 1,
    slug: "teatro-espanol",
    nombre: "Teatro Español",
    direccion: "Alem 1050, Ayacucho",
    latitud: -37.1512,
    longitud: -58.4871,
    imagenUrl: img("1580809361436-42a7ec204889"),
    googleMapsUrl: null,
    descripcion:
      "Sala histórica de la ciudad, con más de cien años de funciones de teatro, música y danza. Platea, palcos y una acústica que sorprende.",
    instagram: "teatroespanolayacucho",
  },
  {
    id: 2,
    slug: "bar-la-estacion",
    nombre: "Bar La Estación",
    direccion: "Av. Solanet y Rivadavia, Ayacucho",
    latitud: -37.1478,
    longitud: -58.4826,
    imagenUrl: img("1572116469696-31de0f17cc34"),
    googleMapsUrl: null,
    descripcion: "Bar frente a las vías con música en vivo los fines de semana, peñas y buena picada.",
    instagram: "barlaestacion",
  },
  {
    id: 3,
    slug: "centro-cultural-municipal",
    nombre: "Centro Cultural Municipal",
    direccion: "Sarmiento 949, Ayacucho",
    latitud: -37.1506,
    longitud: -58.4889,
    imagenUrl: img("1555396273-367ea4eb4db5"),
    googleMapsUrl: null,
    descripcion: "Talleres, muestras, charlas y espectáculos organizados por la Dirección de Cultura.",
    instagram: "culturaayacucho",
  },
  {
    id: 4,
    slug: "plaza-san-martin",
    nombre: "Plaza San Martín",
    direccion: "Plaza principal, frente a la Municipalidad",
    latitud: -37.1517,
    longitud: -58.4857,
    imagenUrl: null,
    googleMapsUrl: null,
    descripcion: "El corazón de la ciudad. Escenario de ferias, fiestas populares y música al aire libre.",
    instagram: null,
  },
  {
    id: 5,
    slug: "predio-ferial",
    nombre: "Predio Ferial",
    direccion: "Ruta 74, acceso a Ayacucho",
    latitud: -37.1601,
    longitud: -58.4692,
    imagenUrl: img("1553284965-83fd3e82fa5a"),
    googleMapsUrl: null,
    descripcion: "Sede de la Fiesta Nacional del Ternero y de las grandes celebraciones criollas.",
    instagram: null,
  },
];

const lugarUbic = (slug: string) => {
  const l = lugaresMock.find((x) => x.slug === slug)!;
  return {
    slug: l.slug,
    nombre: l.nombre,
    direccion: l.direccion,
    latitud: l.latitud,
    longitud: l.longitud,
    googleMapsUrl: l.googleMapsUrl,
  };
};

const cultura = { nombre: "Dirección de Cultura de Ayacucho", instagram: "culturaayacucho" };

type Semilla = Omit<EventoDetalle, "id" | "fechaInicio" | "fechaFin" | "horaAConfirmar"> & {
  /** Día: número = offset desde hoy (negativo = ya pasó); "vie" | "sab" | "dom" = día del próximo finde. */
  dia: number | "vie" | "sab" | "dom";
  /** Hora de inicio. Sin hora → evento con "hora a confirmar" (00:00 a 23:59, como el backend). */
  inicio?: string;
  /** Hora de fin (mismo día, o día siguiente si es menor que inicio). */
  fin?: string;
  /** Duración en días para eventos de varios días. */
  dias?: number;
};

const semillas: Semilla[] = [
  {
    slug: "muestra-anual-de-danzas",
    titulo: "Muestra anual de danzas",
    dia: -4,
    inicio: "20:00",
    fin: "22:00",
    precio: 2000,
    gratis: false,
    imagenUrl: img("1533174072545-7a4b6ad7a6c3"),
    destacado: false,
    categoria: cat("teatro"),
    lugar: lugarUbic("teatro-espanol"),
    descripcion: "Cierre de año de los talleres municipales de danza. (Evento pasado: sirve para probar \"Este evento ya pasó\").",
    linkEntradas: null,
    organizador: cultura,
  },
  {
    slug: "pena-folklorica-de-bienvenida",
    titulo: "Peña folklórica de bienvenida",
    dia: 0,
    inicio: "21:00",
    fin: "01:00",
    precio: 3000,
    gratis: false,
    imagenUrl: img("1460723237483-7a6dc9d0b212"),
    destacado: false,
    categoria: cat("musica"),
    lugar: lugarUbic("bar-la-estacion"),
    descripcion:
      "Noche de chacareras, zambas y empanadas para arrancar el verano. Tocan Los del Ternero y artistas invitados. Se recomienda reservar mesa.",
    linkEntradas: null,
    organizador: { nombre: "Bar La Estación", instagram: "barlaestacion" },
  },
  {
    slug: "la-banda-del-pueblo",
    titulo: "La Banda del Pueblo",
    dia: "sab",
    inicio: "20:30",
    fin: "22:30",
    precio: null,
    gratis: true,
    imagenUrl: img("1501386761578-eac5c94b800a"),
    destacado: false,
    categoria: cat("musica"),
    lugar: lugarUbic("plaza-san-martin"),
    descripcion: "La banda municipal presenta su repertorio de verano en la plaza. Traé tu reposera.",
    linkEntradas: null,
    organizador: cultura,
  },
  {
    slug: "el-amor-es-un-cuento",
    titulo: "El amor es un cuento",
    dia: "sab",
    inicio: "21:00",
    fin: "22:20",
    precio: 5000,
    gratis: false,
    imagenUrl: img("1503095396549-807759245b35"),
    destacado: true,
    categoria: cat("teatro"),
    lugar: lugarUbic("teatro-espanol"),
    descripcion:
      "Comedia romántica del elenco Telón Abierto. Dos vecinos, una carta equivocada y un pueblo entero opinando. Apta para todo público.",
    linkEntradas: "https://example.com/entradas/el-amor-es-un-cuento",
    organizador: { nombre: "Elenco Telón Abierto", instagram: "telonabierto.ayacucho" },
  },
  {
    slug: "feria-de-emprendedores",
    titulo: "Feria de Emprendedores",
    dia: "dom",
    inicio: "16:00",
    fin: "21:00",
    precio: null,
    gratis: true,
    imagenUrl: img("1488459716781-31db52582fe9"),
    destacado: true,
    categoria: cat("ferias"),
    lugar: lugarUbic("plaza-san-martin"),
    descripcion:
      "Más de 40 puestos de productores y emprendedores locales: dulces, quesos, artesanías, plantas y ropa. Con música en vivo y patio de comidas.",
    linkEntradas: null,
    organizador: cultura,
  },
  {
    slug: "tarde-de-juegos",
    titulo: "Tarde de Juegos",
    dia: "dom",
    inicio: "17:00",
    fin: "20:00",
    precio: null,
    gratis: true,
    imagenUrl: img("1503454537195-1dcabb73ffb9"),
    destacado: false,
    categoria: cat("otros"),
    lugar: lugarUbic("centro-cultural-municipal"),
    descripcion: "Inflables, pintacaritas, juegos de kermés y merienda para chicos de 3 a 12 años.",
    linkEntradas: null,
    organizador: cultura,
  },
  {
    slug: "rock-en-la-estacion",
    titulo: "Rock en La Estación",
    dia: "vie",
    inicio: "23:00",
    fin: "02:30",
    precio: 4000,
    gratis: false,
    imagenUrl: img("1516450360452-9312f5e86fc7"),
    destacado: false,
    categoria: cat("musica"),
    lugar: lugarUbic("bar-la-estacion"),
    descripcion: "Tres bandas de la zona: Ruta 74, Los Teros Eléctricos y Mala Junta.",
    linkEntradas: null,
    organizador: { nombre: "Bar La Estación", instagram: "barlaestacion" },
  },
  {
    slug: "torneo-de-futbol-infantil",
    titulo: "Torneo de fútbol infantil",
    dia: 3,
    precio: null,
    gratis: true,
    imagenUrl: img("1574629810360-7efbbe195018"),
    destacado: false,
    categoria: cat("deportes"),
    lugar: null,
    descripcion: "Categorías 2014 a 2018. Inscripción de equipos en la Dirección de Deportes.",
    linkEntradas: null,
    organizador: { nombre: "Dirección de Deportes", instagram: null },
  },
  {
    slug: "cena-de-campo-y-vinos",
    titulo: "Cena de campo y vinos",
    dia: 6,
    inicio: "21:00",
    fin: "23:59",
    precio: 18000,
    gratis: false,
    imagenUrl: img("1414235077428-338989a2e8c0"),
    destacado: false,
    categoria: cat("gastronomia"),
    lugar: lugarUbic("centro-cultural-municipal"),
    descripcion: "Menú de pasos con productos de la zona maridados con vinos de bodegas invitadas. Cupos limitados.",
    linkEntradas: "https://example.com/entradas/cena-de-campo",
    organizador: { nombre: "Cocineros de Ayacucho", instagram: null },
  },
  {
    slug: "la-casa-de-bernarda-alba-elenco-local",
    titulo: "\"La casa de Bernarda Alba\" — elenco local",
    dia: 8,
    inicio: "21:00",
    fin: "22:30",
    precio: 5000,
    gratis: false,
    imagenUrl: null,
    destacado: false,
    categoria: cat("teatro"),
    lugar: lugarUbic("teatro-espanol"),
    descripcion: "Versión del clásico de García Lorca a cargo del elenco municipal.",
    linkEntradas: "https://example.com/entradas/bernarda",
    organizador: cultura,
  },
  {
    slug: "fiesta-de-la-tradicion",
    titulo: "Fiesta de la Tradición",
    dia: 10,
    dias: 3,
    inicio: "10:00",
    fin: "23:00",
    precio: null,
    gratis: true,
    imagenUrl: img("1553284965-83fd3e82fa5a"),
    destacado: true,
    categoria: cat("ferias"),
    lugar: lugarUbic("predio-ferial"),
    descripcion:
      "Tres días de destrezas criollas, jineteada, desfile de agrupaciones gauchas, peñas, artesanos y comidas típicas. La fiesta más grande del año.",
    linkEntradas: null,
    organizador: cultura,
  },
  {
    slug: "bicicleteada-nocturna",
    titulo: "Bicicleteada nocturna",
    dia: 12,
    inicio: "20:00",
    fin: "22:00",
    precio: null,
    gratis: true,
    imagenUrl: img("1517649763962-0c623066013b"),
    destacado: false,
    categoria: cat("deportes"),
    lugar: lugarUbic("plaza-san-martin"),
    descripcion: "Recorrido de 12 km por la ciudad. Llevá luces y casco. Salida desde la plaza.",
    linkEntradas: null,
    organizador: { nombre: "Ayacucho en Bici", instagram: "ayacuchoenbici" },
  },
  {
    slug: "charla-historia-de-ayacucho",
    titulo: "Charla: historia de Ayacucho en fotos",
    dia: 14,
    inicio: "19:00",
    fin: "20:30",
    precio: null,
    gratis: true,
    imagenUrl: img("1560439513-74b037a25d84"),
    destacado: false,
    categoria: cat("teatro"),
    lugar: lugarUbic("centro-cultural-municipal"),
    descripcion: "Un recorrido por el archivo fotográfico municipal, con imágenes inéditas de principios del siglo XX.",
    linkEntradas: null,
    organizador: cultura,
  },
  {
    slug: "festival-de-verano",
    titulo: "Festival de Verano",
    dia: 18,
    inicio: "19:00",
    fin: "01:00",
    precio: 6000,
    gratis: false,
    imagenUrl: img("1470229722913-7c0e2dbbafd3"),
    destacado: false,
    categoria: cat("musica"),
    lugar: lugarUbic("predio-ferial"),
    descripcion: "Festival al aire libre con bandas de toda la región, food trucks y feria de diseño.",
    linkEntradas: "https://example.com/entradas/festival-de-verano",
    organizador: cultura,
  },
  {
    slug: "taller-de-pastas-caseras",
    titulo: "Taller de pastas caseras",
    dia: 20,
    inicio: "18:00",
    fin: "20:00",
    precio: 8000,
    gratis: false,
    imagenUrl: img("1504674900247-0877df9cc836"),
    destacado: false,
    categoria: cat("gastronomia"),
    lugar: lugarUbic("centro-cultural-municipal"),
    descripcion: "Aprendé a amasar ravioles y sorrentinos como los de la abuela. Incluye materiales.",
    linkEntradas: null,
    organizador: { nombre: "Cocineros de Ayacucho", instagram: null },
  },
  {
    slug: "titeres-en-la-plaza",
    titulo: "Títeres en la plaza",
    dia: 24,
    inicio: "18:30",
    fin: "19:30",
    precio: null,
    gratis: true,
    imagenUrl: null,
    destacado: false,
    categoria: cat("otros"),
    lugar: lugarUbic("plaza-san-martin"),
    descripcion: "La compañía Hilos Mágicos presenta \"El ternero que quería volar\".",
    linkEntradas: null,
    organizador: null,
  },
  {
    slug: "noche-de-tango",
    titulo: "Noche de tango",
    dia: 27,
    inicio: "21:30",
    fin: "00:30",
    precio: 3500,
    gratis: false,
    imagenUrl: img("1514525253161-7a46d19cd819"),
    destacado: false,
    categoria: cat("musica"),
    lugar: lugarUbic("teatro-espanol"),
    descripcion: "Orquesta típica en vivo, clase abierta para principiantes y milonga hasta tarde.",
    linkEntradas: null,
    organizador: { nombre: "Milonga La Ayacuchense", instagram: null },
  },
];

/** Construye los eventos con fechas reales a partir de "ahora". */
export function construirEventosMock(ahora: Date): EventoDetalle[] {
  const hoy = diaISO(ahora);
  // Días del próximo finde; si ya pasaron (hoy es sábado o domingo), caen en hoy.
  const { hasta: dom } = rangoCuando("finde", ahora);
  const noAntesDeHoy = (d: string) => (d < hoy ? hoy : d);
  const diaFinde = { vie: noAntesDeHoy(sumarDias(dom, -2)), sab: noAntesDeHoy(sumarDias(dom, -1)), dom };

  return semillas
    .map(({ dia, inicio, fin, dias, ...resto }, i) => {
      const diaInicio = typeof dia === "number" ? sumarDias(hoy, dia) : diaFinde[dia];
      if (!inicio) {
        // Hora a confirmar: mismo formato que el backend.
        return {
          id: i + 1,
          ...resto,
          fechaInicio: iso(diaInicio, "00:00"),
          fechaFin: iso(diaInicio, "23:59"),
          horaAConfirmar: true,
        };
      }
      let diaFin = dias ? sumarDias(diaInicio, dias - 1) : diaInicio;
      if (fin && !dias && fin < inicio) diaFin = sumarDias(diaInicio, 1); // termina pasada la medianoche
      return {
        id: i + 1,
        ...resto,
        fechaInicio: iso(diaInicio, inicio),
        fechaFin: fin ? iso(diaFin, fin) : null,
        horaAConfirmar: false,
      };
    })
    .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));
}

export function construirNoticiasMock(ahora: Date): NoticiaDetalle[] {
  const hoy = diaISO(ahora);
  const publicada = (diasAtras: number, hora: string) => iso(sumarDias(hoy, -diasAtras), hora);

  return [
    {
      id: 1,
      slug: "avanza-la-puesta-en-valor-de-la-plaza-san-martin",
      titulo: "Avanza la puesta en valor de la Plaza San Martín",
      resumen: "Nuevas luminarias, bancos y un escenario fijo para los eventos al aire libre.",
      imagenUrl: img("1529156069898-49953e39b3ac"),
      publicadaEn: publicada(1, "10:30"),
      contenido:
        "La Municipalidad informó que las obras en la Plaza San Martín ya superan el 70% de avance.\n\nEl proyecto incluye recambio de luminarias por tecnología LED, nuevos bancos, veredas accesibles y un escenario fijo que va a permitir organizar recitales y ferias sin montar estructuras temporales.\n\nSe estima que la obra quede terminada antes del inicio de la temporada de verano.",
    },
    {
      id: 2,
      slug: "nueva-edicion-de-la-feria-de-emprendedores",
      titulo: "Nueva edición de la Feria de Emprendedores",
      resumen: "Este domingo vuelve la feria con más de 40 puestos y música en vivo.",
      imagenUrl: img("1528605248644-14dd04022da1"),
      publicadaEn: publicada(3, "09:00"),
      contenido:
        "La Feria de Emprendedores vuelve a la plaza con más de 40 puestos de productores locales.\n\nHabrá patio de comidas, música en vivo y un sector de juegos para chicos. La entrada es libre y gratuita.",
    },
    {
      id: 3,
      slug: "el-futbol-local-mas-vivo-que-nunca",
      titulo: "El fútbol local, más vivo que nunca",
      resumen: null,
      imagenUrl: null,
      publicadaEn: publicada(5, "18:15"),
      contenido:
        "La liga local cerró una temporada récord en convocatoria, con más de 600 chicos y chicas jugando en las categorías formativas.",
    },
  ];
}
