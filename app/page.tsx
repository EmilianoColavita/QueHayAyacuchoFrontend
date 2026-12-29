import type { Metadata } from "next";
import { formatearDia, sumarDias } from "@/lib/fechas";
import { normalizar } from "@/lib/formato";
import type { EntradaBusqueda } from "@/lib/busqueda";
import {
  getCategorias,
  getEventos,
  getLugares,
  getRangoCuando,
  type Categoria,
  type EventoResumen,
  type LugarResumen,
} from "@/lib/api";
import { Hero } from "@/components/home/Hero";
import { Categorias } from "@/components/home/Categorias";
import { EsteFinde } from "@/components/home/EsteFinde";
import { BannerDestacado } from "@/components/home/BannerDestacado";
import { LugaresHome } from "@/components/home/LugaresHome";
import { Proximamente } from "@/components/home/Proximamente";
import { BarraWhatsapp } from "@/components/home/BarraWhatsapp";
import { DestacadoMovil } from "@/components/home/DestacadoMovil";
import { AnuncioDestacado } from "@/components/anuncios/AnuncioDestacado";
import { Vidriera } from "@/components/anuncios/Vidriera";
import { anunciosSeguros } from "@/lib/anuncios";
import { RevelarAlScroll } from "@/components/ui/RevelarAlScroll";

export const metadata: Metadata = {
  title: { absolute: "Qué hacer en Ayacucho hoy, este finde y este mes · Que hay Ayacucho" },
  description:
    "Qué hacer en Ayacucho hoy, este finde y este mes: shows, teatro, ferias, deportes, actividades para chicos y gastronomía. La agenda cultural de la ciudad, en un solo lugar.",
  openGraph: {
    title: "Qué hacer en Ayacucho hoy, este finde y este mes",
    description: "La agenda cultural de Ayacucho: eventos, shows, ferias y más.",
    url: "/",
  },
  alternates: { canonical: "/" },
};

const UN_DIA_MS = 24 * 60 * 60 * 1000;
const duraMasDeUnDia = (e: EventoResumen) =>
  e.fechaFin !== null && new Date(e.fechaFin).getTime() - new Date(e.fechaInicio).getTime() > UN_DIA_MS;

/**
 * Si el backend falla, la home igual se arma (sin esa sección) en vez de romperse entera.
 * Los datos están cacheados 5 minutos: en la próxima revalidación se reintenta.
 */
async function seguro<T>(promesa: Promise<T>, respaldo: T, que: string): Promise<T> {
  try {
    return await promesa;
  } catch (error) {
    console.error(`[home] No se pudo cargar ${que}:`, error);
    return respaldo;
  }
}

const paginaVacia = { content: [] as EventoResumen[], page: 0, size: 0, totalElements: 0, totalPages: 0 };

/** Tope de la API (`size` 1–100): el índice de la búsqueda predictiva toma los próximos 100 eventos. */
const EVENTOS_INDICE = 100;

/**
 * Índice de la búsqueda predictiva del hero. Se arma en el servidor (la API no se llama desde
 * el navegador) y viaja liviano al cliente: sólo lo que se muestra y el texto normalizado.
 */
function armarIndice(eventos: EventoResumen[], lugares: LugarResumen[]): EntradaBusqueda[] {
  return [
    ...eventos.map((e) => ({
      tipo: "evento" as const,
      titulo: e.titulo,
      url: `/eventos/${e.slug}`,
      detalle: `${formatearDia(e.fechaInicio)} · ${e.lugar?.nombre ?? "Lugar a confirmar"}`,
      texto: normalizar([e.titulo, e.categoria.nombre, e.lugar?.nombre ?? ""].join(" ")),
    })),
    ...lugares.map((l) => ({
      tipo: "lugar" as const,
      titulo: l.nombre,
      url: `/lugares/${l.slug}`,
      detalle:
        l.cantidadProximosEventos > 0
          ? `Lugar · ${l.cantidadProximosEventos} ${l.cantidadProximosEventos === 1 ? "próximo" : "próximos"}`
          : "Lugar",
      texto: normalizar([l.nombre, l.direccion ?? ""].join(" ")),
    })),
  ];
}

/** Cantidad de próximos eventos de cada categoría (totalElements de una página de 1). */
async function conCantidades(categorias: Categoria[]) {
  return Promise.all(
    categorias.map(async (c) => ({
      ...c,
      cantidadProximos: (await seguro(getEventos({ categoria: c.slug, size: 1 }), paginaVacia, `los eventos de ${c.slug}`))
        .totalElements,
    })),
  );
}

export default async function Home() {
  const rangoFinde = await getRangoCuando("finde");

  const [categorias, finde, destacados, despues, lugares, proximos100, [anuncioArriba], [anuncioEntre], vidriera] = await Promise.all([
    seguro(getCategorias(), [], "las categorías").then(conCantidades),
    seguro(getEventos({ ...rangoFinde, size: 12 }), paginaVacia, "los eventos del finde"),
    seguro(getEventos({ destacado: true, size: 10 }), paginaVacia, "los destacados"),
    seguro(getEventos({ desde: sumarDias(rangoFinde.hasta, 1), size: 7 }), paginaVacia, "los próximos eventos"),
    seguro(getLugares(), [], "los lugares"),
    seguro(getEventos({ size: EVENTOS_INDICE }), paginaVacia, "el índice de búsqueda"),
    // Publicidad, con moderación: un destacado, UN anuncio entre eventos y la vidriera.
    anunciosSeguros("DESTACADO_ARRIBA"),
    anunciosSeguros("ENTRE_EVENTOS"),
    anunciosSeguros("VIDRIERA"),
  ]);

  // Banner: el próximo destacado de varios días (una fiesta); si no hay, el próximo destacado.
  const destacado = destacados.content.find(duraMasDeUnDia) ?? destacados.content[0] ?? null;

  // Celular: arriba de todo, SOLO el próximo evento destacado (el que pagó por ese lugar).
  // Si es el mismo del banner, el banner no se repite en el celular.
  const destacadoMovil = destacados.content[0] ?? null;
  const bannerSoloEscritorio = destacadoMovil !== null && destacadoMovil.id === destacado?.id;

  // Próximamente: lo que viene después del finde, sin repetir el evento del banner.
  const proximos = despues.content.filter((e) => e.id !== destacado?.id).slice(0, 6);

  const lugaresHome = [...lugares]
    .sort((a, b) => b.cantidadProximosEventos - a.cantidadProximosEventos)
    .slice(0, 4);

  return (
    <div className="pb-12">
      {destacadoMovil && <DestacadoMovil evento={destacadoMovil} />}
      <Hero indice={armarIndice(proximos100.content, lugares)} debajoDelDestacado={destacadoMovil !== null} />
      <Categorias categorias={categorias} />
      <EsteFinde eventos={finde.content} rango={rangoFinde} />
      {anuncioArriba && (
        <div className="mx-auto max-w-7xl px-5 lg:px-8" data-revela>
          <AnuncioDestacado anuncio={anuncioArriba} />
        </div>
      )}
      {destacado && <BannerDestacado evento={destacado} soloEscritorio={bannerSoloEscritorio} />}
      <LugaresHome lugares={lugaresHome} />
      <Proximamente eventos={proximos} anuncio={anuncioEntre ?? null} />
      <Vidriera anuncios={vidriera} className="mx-auto mt-10 max-w-7xl px-5 lg:px-8" />
      <BarraWhatsapp />
      <RevelarAlScroll />
    </div>
  );
}
