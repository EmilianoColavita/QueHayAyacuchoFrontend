import type { Metadata } from "next";
import { formatearDiaISO, sumarDias } from "@/lib/fechas";
import { getEventos, getLugares, getEventosCuando, getRangoCuando, type EventoResumen } from "@/lib/api";
import { getMesesCalendario } from "@/lib/calendario";
import { Hero } from "@/components/home/Hero";
import { EventosHome } from "@/components/home/EventosHome";
import { BannerDestacado } from "@/components/home/BannerDestacado";
import { LugaresHome } from "@/components/home/LugaresHome";
import { Proximamente } from "@/components/home/Proximamente";
import { BarraWhatsapp } from "@/components/home/BarraWhatsapp";
import { ComerciosAuspician } from "@/components/anuncios/ComerciosAuspician";
import { anunciosSeguros } from "@/lib/anuncios";
import { RevelarAlScroll } from "@/components/ui/RevelarAlScroll";
import { SumaTuParte } from "@/components/home/SumaTuParte";
import { CUANDO_POR_DEFECTO } from "@/lib/site";

// Título y descripción según la opción con la que abre la lista (CUANDO_POR_DEFECTO): con «Mes»
// no se promete lo de «hoy». El título del hero («¿Qué hacemos hoy?») no cambia.
const enFoco = CUANDO_POR_DEFECTO[0] === "hoy" ? "hoy, este finde y este mes" : "este mes y este finde";

export const metadata: Metadata = {
  title: { absolute: `Qué hacer en Ayacucho ${enFoco} · Que hay Ayacucho` },
  description: `Qué hacer en Ayacucho ${enFoco}: shows, teatro, ferias, deportes, actividades para chicos y gastronomía. La agenda cultural de la ciudad, en un solo lugar.`,
  openGraph: {
    title: `Qué hacer en Ayacucho ${enFoco}`,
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
  const [rangoFinde, rangoHoy] = await Promise.all([getRangoCuando("finde"), getRangoCuando("hoy")]);

  const [destacados, despues, lugares, deHoy, calendario, [anuncioArriba], [anuncioAbajo, ...otrosEntre], vidriera] = await Promise.all([
    seguro(getEventos({ destacado: true, size: 10 }), paginaVacia, "los destacados"),
    seguro(getEventos({ desde: sumarDias(rangoFinde.hasta, 1), size: 7 }), paginaVacia, "los próximos eventos"),
    seguro(getLugares(), [], "los lugares"),
    seguro(getEventosCuando("hoy", { size: 1 }), paginaVacia, "los eventos de hoy"),
    getMesesCalendario(rangoHoy.desde),
    // Publicidad, con moderación: el destacado y un anuncio entre eventos en la lista, otros
    // ENTRE_EVENTOS al costado del calendario (escritorio) y «Comercios que auspician».
    anunciosSeguros("DESTACADO_ARRIBA"),
    anunciosSeguros("ENTRE_EVENTOS"),
    anunciosSeguros("VIDRIERA"),
  ]);

  // Banner: el próximo destacado de varios días (una fiesta); si no hay, el próximo destacado.
  const destacado = destacados.content.find(duraMasDeUnDia) ?? destacados.content[0] ?? null;

  // Celular: el próximo evento destacado (el que pagó ese lugar) va integrado en la portada.
  // Si es el mismo del banner, el banner no se repite en el celular.
  const destacadoMovil = destacados.content[0] ?? null;
  const hoy = formatearDiaISO(rangoHoy.desde);
  const bannerSoloEscritorio = destacadoMovil !== null && destacadoMovil.id === destacado?.id;

  // Próximamente: lo que viene después del finde, sin repetir el evento del banner.
  const proximos = despues.content.filter((e) => e.id !== destacado?.id).slice(0, 6);

  const lugaresHome = [...lugares]
    .sort((a, b) => b.cantidadProximosEventos - a.cantidadProximosEventos)
    .slice(0, 4);

  return (
    <div className="pb-12">
      <Hero hoy={hoy.charAt(0).toUpperCase() + hoy.slice(1)} cantidadHoy={deHoy.totalElements} destacado={destacadoMovil} />
      {/* Sin la fila de categorías (pedido del owner: en el celular molestaba). La barra de fechas
          va justo debajo del hero y la lista se filtra ahí mismo (como en la maqueta de la socia). */}
      <EventosHome
        hoy={rangoHoy.desde}
        calendario={calendario}
        anuncioArriba={anuncioArriba ?? null}
        anuncioAbajo={anuncioAbajo ?? null}
        anunciosLateral={otrosEntre.slice(0, 3)}
      />
      {destacado && <BannerDestacado evento={destacado} soloEscritorio={bannerSoloEscritorio} />}
      <LugaresHome lugares={lugaresHome} />
      <Proximamente eventos={proximos} hoy={rangoHoy.desde} />
      <ComerciosAuspician anuncios={vidriera} className="mx-auto mt-10 max-w-7xl px-5 lg:px-8" />
      <BarraWhatsapp />
      <SumaTuParte />
      <RevelarAlScroll />
    </div>
  );
}
