import Link from "next/link";
import { CalendarX, ChevronDown, CircleAlert, RotateCcw, RotateCw } from "lucide-react";
import { getEventos, type Anuncio, type DiaISO } from "@/lib/api";
import { consultaEventos, hayFiltros, textoCantidad, urlAgenda, POR_PAGINA, type FiltrosAgenda, type MesCalendario } from "@/lib/agenda";
import { anunciosSeguros } from "@/lib/anuncios";
import { FilasEventosEsqueleto } from "@/components/eventos/FilasEventos";
import { ListaEventos } from "@/components/eventos/ListaEventos";
import { ComerciosAuspician } from "@/components/anuncios/ComerciosAuspician";
import { ColumnaCalendario, ConLateral } from "./ColumnaCalendario";

/** Anuncios ENTRE_EVENTOS de la columna lateral (escritorio), además del que va debajo de la lista. */
const MAX_LATERAL = 3;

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
 * Orden de la lista (owner): los destacados, justo debajo el primer banner (DESTACADO_ARRIBA),
 * los eventos normales y debajo el siguiente banner (el primer ENTRE_EVENTOS). Los demás
 * ENTRE_EVENTOS van en la columna derecha de escritorio, sin repetir el de la lista.
 */
export async function ResultadosAgenda({ filtros: f, rango, hoy, calendario }: Props) {
  const anuncios = Promise.all([
    anunciosSeguros("DESTACADO_ARRIBA"),
    // Con una categoría elegida (por URL), primero los comercios que apuntan a esa categoría.
    anunciosSeguros("ENTRE_EVENTOS", f.categoria ?? undefined),
    anunciosSeguros("VIDRIERA"),
  ]);
  const lateral = (lista: Anuncio[]) => <ColumnaCalendario calendario={calendario} hoy={hoy} filtros={f} anuncios={lista} />;

  let pagina;
  try {
    pagina = await getEventos(consultaEventos(f, rango));
  } catch (error) {
    console.error("[agenda] No se pudo cargar la agenda:", error);
    return <ConLateral lateral={lateral([])}>{<ErrorAgenda url={urlAgenda(f)} />}</ConLateral>;
  }

  const [[destacadoArriba], [debajo, ...resto], vidriera] = await anuncios;
  const enLaColumna = resto.slice(0, MAX_LATERAL);

  if (pagina.content.length === 0) {
    return <ConLateral lateral={lateral(debajo ? [debajo, ...enLaColumna] : [])}>{<VacioAgenda conFiltros={hayFiltros(f)} />}</ConLateral>;
  }

  const hayMas = pagina.totalElements > pagina.content.length;
  const puedeVerMas = hayMas && pagina.size >= f.pagina * POR_PAGINA;

  return (
    <ConLateral lateral={lateral(enLaColumna)}>
      <p className="mb-5 text-[0.95rem] text-tinta-suave" aria-live="polite">
        <strong className="font-display mr-1 text-[1.35rem] text-bosque">{pagina.totalElements}</strong>
        {textoCantidad(pagina.totalElements, f)}
      </p>

      <ListaEventos
        eventos={pagina.content}
        hoy={hoy}
        id="agenda"
        anuncioArriba={destacadoArriba}
        anuncioAbajo={debajo}
        etiqueta="Eventos de la agenda"
        pie={
          puedeVerMas && (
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
          )
        }
      />

      <ComerciosAuspician anuncios={vidriera} className="mt-12" />
    </ConLateral>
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
