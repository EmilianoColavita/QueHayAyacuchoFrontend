// Comercios de prueba (USE_MOCKS=true) con la semántica de GET /anuncios y POST /anuncios/{id}/clic:
// - Solo los activos con abono vigente (acá todos, salvo uno vencido a propósito).
// - Con categoría: primero los que apuntan a esa categoría, después los generales (sin categorías).
//   Los que apuntan a OTRAS categorías no aparecen.
// - El destino y las categorías son internos: nunca salen en la respuesta pública.
// Los comercios son inventados.

import type { Anuncio, ClicRegistrado, Espacio, PreciosPublicidad } from "../types";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;

type ComercioMock = Anuncio & { destinoUrl: string; categorias: string[]; vigente: boolean };

const wa = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
const desdeLaWeb = "Hola, te encontré en Que hay Ayacucho.";

const comerciosMock: ComercioMock[] = [
  {
    id: 1,
    comercio: "Almacén El Rodeo",
    rubro: "Almacén de campo",
    texto: "Picadas, quesos y vinos para el finde. Pedí por WhatsApp.",
    espacio: "DESTACADO_ARRIBA",
    logoUrl: null,
    imagenUrl: img("1414235077428-338989a2e8c0"),
    destinoUrl: wa("5492296400001", desdeLaWeb),
    categorias: [],
    vigente: true,
  },
  {
    id: 2,
    comercio: "Remises Ayacucho",
    rubro: "Remís",
    texto: "Te llevamos y te traemos. Las 24 horas, todos los días.",
    espacio: "ENTRE_EVENTOS",
    logoUrl: null,
    imagenUrl: null,
    destinoUrl: wa("5492296400002", desdeLaWeb),
    categorias: ["musica", "teatro"],
    vigente: true,
  },
  {
    id: 3,
    comercio: "Cervecería La Tranquera",
    rubro: "Cervecería",
    texto: "Birra artesanal y hamburguesas para después del show.",
    espacio: "ENTRE_EVENTOS",
    logoUrl: null,
    imagenUrl: img("1514525253161-7a46d19cd819"),
    destinoUrl: "https://www.instagram.com/",
    categorias: ["musica"],
    vigente: true,
  },
  {
    id: 4,
    comercio: "Parrilla El Fogón",
    rubro: "Restaurante",
    texto: "Asado al asador y mesa para la familia. Reservá tu lugar.",
    espacio: "ENTRE_EVENTOS",
    logoUrl: null,
    imagenUrl: img("1504674900247-0877df9cc836"),
    destinoUrl: wa("5492296400004", desdeLaWeb),
    categorias: ["gastronomia", "teatro"],
    vigente: true,
  },
  {
    id: 5,
    comercio: "Heladería Del Centro",
    rubro: "Heladería",
    texto: "Helado artesanal frente a la plaza. Abierto hasta la 1.",
    espacio: "ENTRE_EVENTOS",
    logoUrl: null,
    imagenUrl: null,
    destinoUrl: wa("5492296400005", desdeLaWeb),
    categorias: [],
    vigente: true,
  },
  {
    id: 6,
    comercio: "Deportes La Cancha",
    rubro: "Artículos deportivos",
    texto: "Botines, pelotas y camisetas. 10 % off con tu entrada.",
    espacio: "ENTRE_EVENTOS",
    logoUrl: null,
    imagenUrl: null,
    destinoUrl: "https://example.com/",
    categorias: ["deportes"],
    vigente: true,
  },
  {
    id: 7,
    comercio: "Kiosco 24",
    rubro: "Kiosco",
    texto: "Abono vencido: no tiene que aparecer en ningún lado.",
    espacio: "ENTRE_EVENTOS",
    logoUrl: null,
    imagenUrl: null,
    destinoUrl: "https://example.com/",
    categorias: [],
    vigente: false,
  },
  ...(
    [
      [8, "Ferretería San Martín", "Ferretería"],
      [9, "Óptica Mirada", "Óptica"],
      [10, "Librería Rayuela", "Librería"],
      [11, "Vivero Las Acacias", "Vivero"],
      [12, "Veterinaria Patitas", "Veterinaria"],
      [13, "Panadería La Espiga", "Panadería"],
    ] as const
  ).map(
    ([id, comercio, rubro]): ComercioMock => ({
      id,
      comercio,
      rubro,
      texto: `${rubro} en Ayacucho.`,
      espacio: "VIDRIERA",
      logoUrl: null,
      imagenUrl: null,
      destinoUrl: wa(`54922964000${id}`, desdeLaWeb),
      categorias: [],
      vigente: true,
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
