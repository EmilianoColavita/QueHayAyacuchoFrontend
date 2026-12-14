import type { Metadata } from "next";
import { sumarDias } from "@/lib/fechas";
import { getCategorias, getEventos, getLugares, getRangoCuando, type EventoResumen } from "@/lib/api";
import { Hero } from "@/components/home/Hero";
import { Categorias } from "@/components/home/Categorias";
import { EsteFinde } from "@/components/home/EsteFinde";
import { BannerDestacado } from "@/components/home/BannerDestacado";
import { LugaresHome } from "@/components/home/LugaresHome";
import { Proximamente } from "@/components/home/Proximamente";
import { BarraWhatsapp } from "@/components/home/BarraWhatsapp";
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

export default async function Home() {
  const rangoFinde = await getRangoCuando("finde");

  const [categorias, finde, destacados, despues, lugares] = await Promise.all([
    seguro(getCategorias(), [], "las categorías"),
    seguro(getEventos({ ...rangoFinde, size: 12 }), paginaVacia, "los eventos del finde"),
    seguro(getEventos({ destacado: true, size: 10 }), paginaVacia, "los destacados"),
    seguro(getEventos({ desde: sumarDias(rangoFinde.hasta, 1), size: 7 }), paginaVacia, "los próximos eventos"),
    seguro(getLugares(), [], "los lugares"),
  ]);

  // Banner: el próximo destacado de varios días (una fiesta); si no hay, el próximo destacado.
  const destacado = destacados.content.find(duraMasDeUnDia) ?? destacados.content[0] ?? null;

  // Próximamente: lo que viene después del finde, sin repetir el evento del banner.
  const proximos = despues.content.filter((e) => e.id !== destacado?.id).slice(0, 6);

  const lugaresHome = [...lugares]
    .sort((a, b) => b.cantidadProximosEventos - a.cantidadProximosEventos)
    .slice(0, 4);

  return (
    <div className="pb-12">
      <Hero />
      <Categorias categorias={categorias} />
      <EsteFinde eventos={finde.content} rango={rangoFinde} />
      {destacado && <BannerDestacado evento={destacado} />}
      <LugaresHome lugares={lugaresHome} />
      <Proximamente eventos={proximos} />
      <BarraWhatsapp />
      <RevelarAlScroll />
    </div>
  );
}
