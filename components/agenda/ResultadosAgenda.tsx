import Link from "next/link";
import { CalendarX, ChevronDown, CircleAlert, RotateCcw, RotateCw } from "lucide-react";
import { getEventos, type DiaISO } from "@/lib/api";
import {
  agruparPorDia,
  consultaEventos,
  hayFiltros,
  textoCantidad,
  tituloDia,
  urlAgenda,
  POR_PAGINA,
  type FiltrosAgenda,
} from "@/lib/agenda";
import { TarjetaEvento } from "@/components/eventos/TarjetaEvento";

const SIZES_TARJETA = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";
const grilla = "grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3";

type Props = {
  filtros: FiltrosAgenda;
  rango: { desde: DiaISO; hasta?: DiaISO };
  hoy: DiaISO;
};

/** Lista de la agenda agrupada por día, con los estados vacío y error. */
export async function ResultadosAgenda({ filtros: f, rango, hoy }: Props) {
  let pagina;
  try {
    pagina = await getEventos(consultaEventos(f, rango));
  } catch (error) {
    console.error("[agenda] No se pudo cargar la agenda:", error);
    return <ErrorAgenda url={urlAgenda(f)} />;
  }

  if (pagina.content.length === 0) return <VacioAgenda conFiltros={hayFiltros(f)} />;

  const hayMas = pagina.totalElements > pagina.content.length;
  const dias = agruparPorDia(pagina.content, rango, hayMas);
  const puedeVerMas = hayMas && pagina.size >= f.pagina * POR_PAGINA;

  return (
    <>
      <p className="mb-5 text-[0.95rem] text-tinta-suave" aria-live="polite">
        <strong className="font-display mr-1 text-[1.35rem] text-bosque">{pagina.totalElements}</strong>
        {textoCantidad(pagina.totalElements, f.cuando)}
      </p>

      <div className="flex flex-col gap-10 lg:gap-13">
        {dias.map(({ dia, eventos }) => {
          const t = tituloDia(dia, hoy);
          return (
            <section key={dia} aria-labelledby={`dia-${dia}`}>
              <div className="mb-5 flex items-center gap-3">
                <h2 id={`dia-${dia}`} className="font-display text-[clamp(1.45rem,4.5vw,2rem)] leading-tight font-bold text-bosque">
                  {t.texto}
                </h2>
                {t.extra && (
                  <span className="shrink-0 rounded-full bg-terracota-700 px-3 py-0.5 text-sm font-semibold text-white">{t.extra}</span>
                )}
                <span aria-hidden="true" className="h-px flex-1 bg-linea" />
              </div>
              <ul className={grilla}>
                {eventos.map((e) => (
                  <li key={e.id}>
                    <TarjetaEvento evento={e} sizes={SIZES_TARJETA} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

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
    </>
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
          ? "Probá con otra fecha o categoría, o sacá la búsqueda por texto."
          : "Muy pronto vas a ver acá todo lo que pasa en Ayacucho. ¿Organizás algo?"}
      </p>
      <Link
        href={conFiltros ? "/agenda" : "/publicar"}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracota-700 px-6 font-semibold text-white transition-colors hover:bg-terracota-800"
      >
        {conFiltros && <RotateCcw className="size-4" aria-hidden="true" />}
        {conFiltros ? "Limpiar filtros" : "Publicá tu evento"}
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
    <div aria-busy="true" aria-label="Cargando eventos">
      <div className="mb-6 h-6 w-28 animate-pulse rounded-full bg-crema-200" />
      <div className="mb-5 h-8 w-64 max-w-[70%] animate-pulse rounded-full bg-crema-200" />
      <div className={grilla}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} aria-hidden="true" className="overflow-hidden rounded-card bg-white shadow-card">
            <div className="aspect-16/10 animate-pulse bg-crema-200" />
            <div className="flex flex-col gap-2.5 p-4">
              <div className="h-5 w-4/5 animate-pulse rounded-full bg-crema-200" />
              <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-crema-200" />
              <div className="h-3.5 w-1/3 animate-pulse rounded-full bg-crema-200" />
              <div className="flex justify-between pt-2">
                <div className="h-6 w-18 animate-pulse rounded-full bg-crema-200" />
                <div className="h-6 w-18 animate-pulse rounded-full bg-crema-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
