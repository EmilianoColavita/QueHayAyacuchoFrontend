import type { Metadata } from "next";
import { CloudOff, MapPin, MapPinOff } from "lucide-react";
import { getEventos, getLugares, type EventoResumen, type LugarResumen } from "@/lib/api";
import { ordenarPorActividad, proximosPorLugar, totalProximosEventos } from "@/lib/lugares";
import { Antetitulo } from "@/components/ui/Antetitulo";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { TarjetaLugarGrande } from "@/components/lugares/TarjetaLugarGrande";
import { AnuncioDestacado } from "@/components/anuncios/AnuncioDestacado";
import { ComerciosAuspician } from "@/components/anuncios/ComerciosAuspician";
import { anunciosSeguros } from "@/lib/anuncios";

const descripcion =
  "Teatros, bares, plazas y predios de Ayacucho donde pasan las cosas, con sus próximos eventos, dirección y cómo llegar.";

export const metadata: Metadata = {
  title: "Lugares de Ayacucho",
  description: descripcion,
  openGraph: { title: "Lugares de Ayacucho", description: descripcion, url: "/lugares" },
  alternates: { canonical: "/lugares" },
};

/** Próximos eventos que se miran para armar el "Se viene" de cada tarjeta (el máximo del contrato). */
const EVENTOS_PARA_PROXIMOS = 100;

type Datos = { lugares: LugarResumen[]; proximos: Map<string, EventoResumen[]> } | null;

async function cargar(): Promise<Datos> {
  try {
    const [lugares, eventos] = await Promise.all([
      getLugares(),
      getEventos({ size: EVENTOS_PARA_PROXIMOS }).catch((error) => {
        // Sin los eventos, las tarjetas igual se muestran (sin el "Se viene").
        console.error("[lugares] No se pudieron cargar los próximos eventos:", error);
        return null;
      }),
    ]);
    return { lugares: ordenarPorActividad(lugares), proximos: proximosPorLugar(eventos?.content ?? [], 2) };
  } catch (error) {
    console.error("[lugares] No se pudieron cargar los lugares:", error);
    return null;
  }
}

export default async function LugaresPage() {
  const [datos, [anuncioArriba], vidriera] = await Promise.all([
    cargar(),
    anunciosSeguros("DESTACADO_ARRIBA"),
    anunciosSeguros("VIDRIERA"),
  ]);

  return (
    <div className="pb-14">
      <header className="mx-auto max-w-7xl px-5 pt-9 pb-5 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-8 lg:px-8 lg:pt-14 lg:pb-6">
        <div>
          <Antetitulo Icono={MapPin}>Dónde pasa</Antetitulo>
          <h1 className="font-display text-[clamp(2.6rem,10vw,5rem)] leading-none font-bold text-bosque [&_em]:font-medium [&_em]:text-terracota">
            Lugares de <em>Ayacucho</em>
          </h1>
          <p className="mt-4 max-w-136 text-lg text-tinta-suave">
            Teatros, bares, plazas y predios donde pasan las cosas. Entrá a cada uno y mirá qué se viene.
          </p>
        </div>
        {datos && datos.lugares.length > 0 && (
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-linea pt-5 text-[0.95rem] text-tinta-suave lg:m-0 lg:flex-col lg:border-0 lg:p-0 lg:text-right">
            <span>
              <strong className="font-display mr-1.5 text-[1.6rem] font-bold text-bosque">{datos.lugares.length}</strong>
              {datos.lugares.length === 1 ? "lugar" : "lugares"}
            </span>
            <span>
              <strong className="font-display mr-1.5 text-[1.6rem] font-bold text-bosque">
                {totalProximosEventos(datos.lugares)}
              </strong>
              eventos por venir
            </span>
          </p>
        )}
      </header>

      {anuncioArriba && (
        <div className="mx-auto max-w-7xl px-5 pt-2 pb-4 lg:px-8">
          <AnuncioDestacado anuncio={anuncioArriba} />
        </div>
      )}

      <section aria-label="Listado de lugares" className="mx-auto max-w-7xl px-5 pt-4 lg:px-8">
        {datos === null ? (
          <EstadoVacio
            Icono={CloudOff}
            titulo="No pudimos cargar los lugares"
            recuadro
            acciones={[{ href: "/agenda", texto: "Ir a la agenda", estilo: "borde" }]}
          >
            <p>Probá de nuevo en un rato. Mientras tanto, la agenda sigue disponible.</p>
          </EstadoVacio>
        ) : datos.lugares.length === 0 ? (
          <EstadoVacio
            Icono={MapPinOff}
            titulo="Todavía no hay lugares cargados"
            recuadro
            acciones={[{ href: "/publicar", texto: "Sumá tu evento", estilo: "terracota" }]}
          >
            <p>Los lugares aparecen cuando tienen al menos un evento publicado. ¿Organizás algo? Cargalo gratis.</p>
          </EstadoVacio>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-8">
            {datos.lugares.map((l) => (
              <li key={l.id}>
                <TarjetaLugarGrande
                  lugar={l}
                  proximos={datos.proximos.get(l.slug) ?? []}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <ComerciosAuspician anuncios={vidriera} className="mx-auto mt-12 max-w-7xl px-5 lg:px-8" />
    </div>
  );
}
