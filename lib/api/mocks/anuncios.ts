// Comercios de prueba (USE_MOCKS=true) con la semántica de GET /anuncios y POST /anuncios/{id}/clic:
// - Solo los activos con abono vigente (acá todos, salvo uno vencido a propósito).
// - Con categoría: primero los que apuntan a esa categoría, después los generales (sin categorías).
//   Los que apuntan a OTRAS categorías no aparecen.
// - El destino y las categorías son internos: nunca salen en la respuesta pública. El tipo de
//   destino (destinoTipo: WHATSAPP, INSTAGRAM o WEB) sí, para el ícono del botón (a confirmar).
// Los comercios son inventados.

import type { Anuncio, ClicRegistrado, Espacio, PreciosPublicidad } from "../types";
import { logosMock } from "./logos";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;

type ComercioMock = Anuncio & { destinoUrl: string; categorias: string[]; vigente: boolean };

const wa = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
const desdeLaWeb = "Hola, te encontré en Que hay Ayacucho.";

type Base = Omit<ComercioMock, "espacio" | "vigente" | "imagenUrl" | "categorias"> &
  Partial<Pick<ComercioMock, "imagenUrl" | "categorias" | "vigente">>;
const en = (espacio: Espacio, c: Base): ComercioMock => ({ imagenUrl: null, categorias: [], vigente: true, ...c, espacio });

const comerciosMock: ComercioMock[] = [
  en("DESTACADO_ARRIBA", {
    id: 1,
    comercio: "Almacén El Rodeo",
    rubro: "Almacén de campo",
    texto: "Picadas, quesos y vinos para el finde. Pedí por WhatsApp.",
    logoUrl: logosMock.elRodeo,
    imagenUrl: img("1414235077428-338989a2e8c0"),
    destinoTipo: "WHATSAPP",
    destinoUrl: wa("5492296400001", desdeLaWeb),
  }),
  // ENTRE_EVENTOS: el primero general es el que va debajo de la lista; los demás, al costado.
  en("ENTRE_EVENTOS", {
    id: 2,
    comercio: "Ferretería El Ancla",
    rubro: "Hogar y construcción",
    texto: "Todo para la construcción y el hogar en el centro. Consultá ofertas.",
    logoUrl: logosMock.elAncla,
    destinoTipo: "WHATSAPP",
    destinoUrl: wa("5492296400002", desdeLaWeb),
  }),
  en("ENTRE_EVENTOS", {
    id: 3,
    comercio: "Remís Ya",
    rubro: "Remises y traslados",
    texto: "Te llevamos y te traemos. Las 24 horas, todos los días.",
    logoUrl: logosMock.remisYa,
    destinoTipo: "WHATSAPP",
    destinoUrl: wa("5492296400003", desdeLaWeb),
    categorias: ["musica", "teatro"],
  }),
  en("ENTRE_EVENTOS", {
    id: 4,
    comercio: "Cervecería Pampa Fría",
    rubro: "Gastronomía",
    texto: "Birra artesanal y hamburguesas para después del show.",
    logoUrl: logosMock.pampaFria,
    destinoTipo: "INSTAGRAM",
    destinoUrl: "https://www.instagram.com/",
    categorias: ["musica"],
  }),
  en("ENTRE_EVENTOS", {
    // Sin logo a propósito: se ve el bloque con las iniciales.
    id: 5,
    comercio: "Parrilla El Fogón",
    rubro: "Restaurante",
    texto: "Asado al asador y mesa para la familia. Reservá tu lugar.",
    logoUrl: null,
    destinoTipo: "WHATSAPP",
    destinoUrl: wa("5492296400005", desdeLaWeb),
    categorias: ["gastronomia", "teatro"],
  }),
  en("ENTRE_EVENTOS", {
    id: 6,
    comercio: "Deportes La Cancha",
    rubro: "Artículos deportivos",
    texto: "Botines, pelotas y camisetas. 10 % off con tu entrada.",
    logoUrl: null,
    destinoTipo: "WEB",
    destinoUrl: "https://example.com/",
    categorias: ["deportes"],
  }),
  en("ENTRE_EVENTOS", {
    id: 7,
    comercio: "Kiosco 24",
    rubro: "Kiosco",
    texto: "Abono vencido: no tiene que aparecer en ningún lado.",
    logoUrl: null,
    destinoTipo: "WEB",
    destinoUrl: "https://example.com/",
    vigente: false,
  }),
  // VIDRIERA: «Comercios que auspician».
  ...(
    [
      [8, "Pizzería Don Tano", "Gastronomía", logosMock.donTano, "WHATSAPP"],
      [9, "Ferretería El Ancla", "Hogar y construcción", logosMock.elAncla, "WHATSAPP"],
      [10, "Remís Ya", "Remises y traslados", logosMock.remisYa, "WHATSAPP"],
      [11, "Cervecería Pampa Fría", "Gastronomía", logosMock.pampaFria, "INSTAGRAM"],
      [12, "Vestite Bien", "Indumentaria", logosMock.vestiteBien, "INSTAGRAM"],
      [13, "Heladería Polo Sur", "Heladería", logosMock.poloSur, "WHATSAPP"],
      [14, "La Parada", "Kiosco", logosMock.laParada, "WHATSAPP"],
      [15, "Raíz Estudio", "Diseño y deco", logosMock.raiz, "INSTAGRAM"],
      [16, "Óptica Centro", "Salud visual", logosMock.opticaCentro, "WEB"],
    ] as const
  ).map(([id, comercio, rubro, logoUrl, destinoTipo]) =>
    en("VIDRIERA", {
      id,
      comercio,
      rubro,
      texto: `${rubro} en Ayacucho.`,
      logoUrl,
      destinoTipo,
      destinoUrl:
        destinoTipo === "WHATSAPP"
          ? wa(`54922964000${id}`, desdeLaWeb)
          : destinoTipo === "INSTAGRAM"
            ? "https://www.instagram.com/"
            : "https://example.com/",
    }),
  ),
];

function aAnuncio({ destinoUrl: _d, categorias: _c, vigente: _v, ...anuncio }: ComercioMock): Anuncio {
  return anuncio;
}

export function mockAnuncios(espacio: Espacio, categoria?: string): Anuncio[] {
  const vigentes = comerciosMock.filter((c) => c.vigente && c.espacio === espacio);
  if (!categoria) return vigentes.map(aAnuncio);
  const apuntan = vigentes.filter((c) => c.categorias.includes(categoria));
  const generales = vigentes.filter((c) => c.categorias.length === 0);
  return [...apuntan, ...generales].map(aAnuncio);
}

export function mockClic(id: number): ClicRegistrado | null {
  const comercio = comerciosMock.find((c) => c.id === id && c.vigente);
  if (!comercio) return null;
  console.info(`[mocks] Clic en el anuncio ${id} (${comercio.comercio})`);
  return { destinoUrl: comercio.destinoUrl };
}

/** Valores iniciales del contrato. */
export const preciosMock: PreciosPublicidad = {
  destacadoArriba: 45000,
  entreEventos: 25000,
  vidriera: 12000,
  eventoDestacado: 6000,
  primerMesBonificado: true,
  cupoDestacadosPorDia: 2,
};
