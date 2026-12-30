import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarX, ChevronDown, CircleAlert, RotateCcw, RotateCw } from "lucide-react";
import { getEventos, type Anuncio, type DiaISO } from "@/lib/api";
import { consultaEventos, hayFiltros, textoCantidad, urlAgenda, POR_PAGINA, type FiltrosAgenda, type MesCalendario } from "@/lib/agenda";
import { anunciosSeguros } from "@/lib/anuncios";
import { GrillaDestacados } from "@/components/eventos/TarjetaDestacada";
import { FilasEventos, FilasEventosEsqueleto, cuandoCorto } from "@/components/eventos/FilasEventos";
import { DestacadoFijo } from "@/components/eventos/DestacadoFijo";
import { nombreLugar } from "@/components/eventos/TarjetaEvento";
import { AnuncioDestacado } from "@/components/anuncios/AnuncioDestacado";
import { TarjetaAnuncio } from "@/components/anuncios/TarjetaAnuncio";
import { Vidriera } from "@/components/anuncios/Vidriera";
import { CalendarioLateral } from "./CalendarioAgenda";

const SIZES_DESTACADO = "(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw";
/** Anuncios ENTRE_EVENTOS de la columna lateral (escritorio) y de abajo de la lista (celular). */
const MAX_ANUNCIOS = 3;
const ID_DESTACADO = "agenda-destacado";

type Props = {
  filtros: FiltrosAgenda;
  rango: { desde: DiaISO; hasta?: DiaISO };
  hoy: DiaISO;
  /** Meses del calendario (columna derecha en escritorio). */
  calendario: MesCalendario[];
};

/**
 * Agenda con el formato de la maqueta de la socia: en escritorio, los eventos a la izquierda y a
 * la derecha el calendario (con los anuncios debajo), que acompaña el scroll.
 *
 * Reglas del owner: los destacados (pagos) van en tarjeta con foto, mapa y entradas; los normales,
 * en filas FECHA | EVENTO | LUGAR. La publicidad no corta la lista: el destacado arriba va antes,
 * y los anuncios entre eventos y la vidriera, después (en escritorio, al costado).
 */
export async function ResultadosAgenda({ filtros: f, rango, hoy, calendario }: Props) {
  const anuncios = Promise.all([
    anunciosSeguros("DESTACADO_ARRIBA"),
    // Con una categoría elegida (por URL), primero los comercios que apuntan a esa categoría.
    anunciosSeguros("ENTRE_EVENTOS", f.categoria ?? undefined),
    anunciosSeguros("VIDRIERA"),
  ]);
  const lateral = (lista: Anuncio[]) => <ColumnaDerecha calendario={calendario} hoy={hoy} filtros={f} anuncios={lista} />;

  let pagina;
  try {
    pagina = await getEventos(consultaEventos(f, rango));
  } catch (error) {
    console.error("[agenda] No se pudo cargar la agenda:", error);
    return <ConLateral lateral={lateral([])}>{<ErrorAgenda url={urlAgenda(f)} />}</ConLateral>;
  }

  const [[destacadoArriba], entreEventos, vidriera] = await anuncios;
  const enLaLista = entreEventos.slice(0, MAX_ANUNCIOS);

  if (pagina.content.length === 0) {
    return <ConLateral lateral={lateral(enLaLista)}>{<VacioAgenda conFiltros={hayFiltros(f)} />}</ConLateral>;
  }

  const destacados = pagina.content.filter((e) => e.destacado);
  const normales = pagina.content.filter((e) => !e.destacado);
  const fijo = destacados[0];
  const hayMas = pagina.totalElements > pagina.content.length;
  const puedeVerMas = hayMas && pagina.size >= f.pagina * POR_PAGINA;

  return (
    <ConLateral lateral={lateral(enLaLista)}>
      <p className="mb-5 text-[0.95rem] text-tinta-suave" aria-live="polite">
        <strong className="font-display mr-1 text-[1.35rem] text-bosque">{pagina.totalElements}</strong>
        {textoCantidad(pagina.totalElements, f)}
      </p>

      {destacadoArriba && <AnuncioDestacado anuncio={destacadoArriba} className="mb-8" />}

      {/* La sección de eventos: la franja del destacado queda fija (celular) mientras dura. */}
      <div>
        {fijo && (
          <DestacadoFijo
            slug={fijo.slug}
            titulo={fijo.titulo}
            cuando={cuandoCorto(fijo, hoy)}
            lugar={nombreLugar(fijo)}
            idObjetivo={ID_DESTACADO}
            debajoDe="filtros"
          />
        )}
        {destacados.length > 0 && (
          <section aria-labelledby="agenda-destacados" className="mb-9">
            <h2 id="agenda-destacados" className="mb-4 text-[0.78rem] font-bold tracking-[0.12em] text-terracota-700 uppercase">
              Destacados
            </h2>
            <GrillaDestacados eventos={destacados} sizes={SIZES_DESTACADO} idPrimero={ID_DESTACADO} />
          </section>
        )}

        {normales.length > 0 && (
          <section aria-labelledby="agenda-todos">
            <h2 id="agenda-todos" className={destacados.length > 0 ? "font-display mb-3 text-[1.6rem] font-bold text-bosque" : "sr-only"}>
              Más eventos
            </h2>
            <FilasEventos eventos={normales} hoy={hoy} etiqueta="Eventos de la agenda" />
          </section>
        )}

        {puedeVerMas && (
          <div className="mt-10 flex justify-center">
            <Link
              href={urlAgenda({ ...f, pagina: f.pagina + 1 })}
              scroll={false}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border-[1.5px] border-bosque px-6 font-semibold text-bosque transition-colors hover:bg-bosque hover:text-crema"
            >
              Ver más eventos
              <ChevronDown className="size-5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Celular y tablet: los anuncios entre eventos van después de la lista (en escritorio, al costado). */}
      {enLaLista.length > 0 && (
        <section aria-labelledby="agenda-auspician" className="mt-12 lg:hidden">
          <TituloAuspician id="agenda-auspician" />
          <ul className="grid gap-3 sm:grid-cols-2">
            {enLaLista.map((a) => (
              <li key={a.id}>
                <TarjetaAnuncio anuncio={a} variante="compacta" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Vidriera anuncios={vidriera} className="mt-12 border-t border-linea pt-6" />
    </ConLateral>
  );
}

/** Dos columnas desde escritorio: la lista y, a la derecha, el calendario con los anuncios. */
function ConLateral({ children, lateral }: { children: ReactNode; lateral: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 xl:gap-12">
      <div className="min-w-0">{children}</div>
      {lateral}
    </div>
  );
}

const TituloAuspician = ({ id }: { id: string }) => (
  <h2 id={id} className="mb-3 text-[0.78rem] font-bold tracking-[0.12em] text-tinta-suave uppercase">
    <span aria-hidden="true" className="mr-1.5 inline-block size-1.5 -translate-y-0.5 rounded-full bg-terracota" />
    Auspician
  </h2>
);

/** Columna derecha de escritorio: calendario arriba y anuncios ENTRE_EVENTOS abajo; acompaña el scroll. */
function ColumnaDerecha({
  calendario,
  hoy,
  filtros,
  anuncios,
}: {
  calendario: MesCalendario[];
  hoy: DiaISO;
  filtros: FiltrosAgenda;
  anuncios: Anuncio[];
}) {
  return (
    <aside
      aria-label="Calendario y comercios que auspician"
      className="sticky top-[calc(var(--alto-barra)+var(--alto-filtros)+1.5rem)] hidden flex-col gap-6 lg:flex"
    >
      <CalendarioLateral meses={calendario} hoy={hoy} filtros={filtros} />
      {anuncios.length > 0 && (
        <section aria-labelledby="lateral-titulo">
          <TituloAuspician id="lateral-titulo" />
          <ul className="flex flex-col gap-3">
            {anuncios.map((a) => (
              <li key={a.id}>
                <TarjetaAnuncio anuncio={a} variante="compacta" />
              </li>
            ))}
          </ul>
          <Link href="/anunciar" className="mt-4 inline-block text-sm font-semibold text-terracota-600 hover:text-terracota-700 hover:underline">
            Anunciá tu comercio acá
          </Link>
        </section>
      )}
    </aside>
  );
}

function VacioAgenda({ conFiltros }: { conFiltros: boolean }) {
  return (
    <div className="mx-auto max-w-lg rounded-card bg-white px-5 py-12 text-center shadow-card">
      <CalendarX className="mx-auto mb-3 size-10 text-terracota" aria-hidden="true" />
      <h2 className="font-display text-2xl font-bold text-bosque">
        {conFiltros ? "No encontramos eventos con esos filtros" : "Todavía no hay eventos en la agenda"}
      </h2>
      <p className="mt-2 mb-5 text-tinta-suave">
        {conFiltros
          ? "Probá con otra fecha del calendario, o sacá la búsqueda por texto."
          : "Muy pronto vas a ver acá todo lo que pasa en Ayacucho. ¿Organizás algo?"}
      </p>
      <Link
        href={conFiltros ? "/agenda" : "/publicar"}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracota-700 px-6 font-semibold text-white transition-colors hover:bg-terracota-800"
      >
        {conFiltros && <RotateCcw className="size-4" aria-hidden="true" />}
        {conFiltros ? "Limpiar filtros" : "Sumá tu evento"}
      </Link>
    </div>
  );
}

function ErrorAgenda({ url }: { url: string }) {
  return (
    <div role="alert" className="mx-auto flex max-w-2xl gap-3 rounded-card border border-terracota/40 bg-terracota-claro p-5 text-tinta">
      <CircleAlert className="mt-0.5 size-6 shrink-0 text-terracota-700" aria-hidden="true" />
      <div>
        <p className="text-[1.05rem] font-bold">No pudimos cargar la agenda</p>
        <p className="mt-1">Hubo un problema al conectar con el servidor. Probá de nuevo en unos minutos.</p>
        {/* Link común (no <Link>): recarga la página entera y vuelve a pedir los datos. */}
        <a
          href={url}
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          Reintentar
        </a>
      </div>
    </div>
  );
}

/** Esqueleto mientras llegan los eventos (estado "cargando" de la maqueta). */
export function ResultadosAgendaEsqueleto() {
  return (
    <div aria-busy="true" aria-label="Cargando eventos" className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 xl:gap-12">
      <div>
        <div className="mb-6 h-6 w-28 animate-pulse rounded-full bg-crema-200" />
        <div className="mb-9 grid gap-4 sm:grid-cols-2 sm:gap-5">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} aria-hidden="true" className="overflow-hidden rounded-card bg-white shadow-card">
              <div className="aspect-16/10 animate-pulse bg-crema-200" />
              <div className="flex flex-col gap-2.5 p-4">
                <div className="h-5 w-4/5 animate-pulse rounded-full bg-crema-200" />
                <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-crema-200" />
              </div>
            </div>
          ))}
        </div>
        <FilasEventosEsqueleto />
      </div>
      <div aria-hidden="true" className="hidden h-96 animate-pulse rounded-card bg-crema-200 lg:block" />
    </div>
  );
}
