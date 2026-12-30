import type { ReactNode } from "react";
import type { Anuncio, DiaISO, EventoResumen } from "@/lib/api";
import { GrillaDestacados } from "@/components/eventos/TarjetaDestacada";
import { FilasEventos, cuandoCorto } from "@/components/eventos/FilasEventos";
import { DestacadoFijo } from "@/components/eventos/DestacadoFijo";
import { nombreLugar } from "@/components/eventos/TarjetaEvento";
import { AnuncioDestacado } from "@/components/anuncios/AnuncioDestacado";
import { TarjetaAnuncio } from "@/components/anuncios/TarjetaAnuncio";

const SIZES_DESTACADO = "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw";

type Props = {
  eventos: EventoResumen[];
  hoy: DiaISO;
  /** Prefijo de los ids de la lista (tienen que ser únicos en la página). */
  id: string;
  /** Primer banner: justo debajo de los destacados (arriba de todo si no hay destacados). */
  anuncioArriba?: Anuncio | null;
  /** Siguiente banner: debajo de los eventos normales. */
  anuncioAbajo?: Anuncio | null;
  /** Nombre accesible de la tabla de eventos normales. */
  etiqueta: string;
  /** Lo que va al pie de la lista (por ejemplo, «Ver más eventos»). */
  pie?: ReactNode;
};

/**
 * Lista de eventos de la home y de la agenda, con las reglas del owner:
 * 1. los destacados (pagos), en tarjeta con foto, mapa y entradas;
 * 2. justo debajo, el primer banner de publicidad;
 * 3. los eventos normales, en filas FECHA | EVENTO | LUGAR;
 * 4. debajo, el siguiente banner.
 * En el celular, el primer destacado queda fijo arriba (franja compacta, debajo de la barra de
 * filtros) mientras se baja por la lista.
 */
export function ListaEventos({ eventos, hoy, id, anuncioArriba = null, anuncioAbajo = null, etiqueta, pie }: Props) {
  const destacados = eventos.filter((e) => e.destacado);
  const normales = eventos.filter((e) => !e.destacado);
  const fijo = destacados[0];
  const idDestacado = `${id}-destacado`;

  return (
    <>
      {/* La sección de eventos: la franja del destacado queda fija (celular) mientras dura. */}
      <div>
        {fijo && (
          <DestacadoFijo
            slug={fijo.slug}
            titulo={fijo.titulo}
            cuando={cuandoCorto(fijo, hoy)}
            lugar={nombreLugar(fijo)}
            idObjetivo={idDestacado}
            debajoDe="filtros"
          />
        )}
        {destacados.length > 0 && (
          <section aria-labelledby={`${id}-destacados`} className="mb-8">
            <h2 id={`${id}-destacados`} className="mb-4 text-[0.78rem] font-bold tracking-[0.12em] text-terracota-700 uppercase">
              Destacados
            </h2>
            <GrillaDestacados eventos={destacados} sizes={SIZES_DESTACADO} idPrimero={idDestacado} />
          </section>
        )}

        {anuncioArriba && <AnuncioDestacado anuncio={anuncioArriba} className="mb-9" />}

        {normales.length > 0 && (
          <section aria-labelledby={`${id}-todos`}>
            <h2 id={`${id}-todos`} className={destacados.length > 0 ? "font-display mb-3 text-[1.6rem] font-bold text-bosque" : "sr-only"}>
              Más eventos
            </h2>
            <FilasEventos eventos={normales} hoy={hoy} etiqueta={etiqueta} />
          </section>
        )}

        {pie}
      </div>

      {anuncioAbajo && (
        <div className="mt-10">
          <TarjetaAnuncio anuncio={anuncioAbajo} variante="compacta" />
        </div>
      )}
    </>
  );
}
