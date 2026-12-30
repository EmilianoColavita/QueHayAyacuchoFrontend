import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { getCategorias, getEventos, getRangoCuando, type Categoria, type DiaISO } from "@/lib/api";
import {
  diasConEventos,
  leerFiltrosAgenda,
  mesesDelCalendario,
  metadatosAgenda,
  rangoAgenda,
  urlAgenda,
  type MesCalendario,
} from "@/lib/agenda";
import { BuscadorAgenda, BuscadorAgendaEsqueleto } from "@/components/agenda/BuscadorAgenda";
import { FiltrosAgenda, FiltrosAgendaEsqueleto } from "@/components/agenda/FiltrosAgenda";
import { ResultadosAgenda, ResultadosAgendaEsqueleto } from "@/components/agenda/ResultadosAgenda";

type SearchParams = PageProps<"/agenda">["searchParams"];

/** Meses que se pueden recorrer en el calendario (el de hoy y los dos siguientes). */
const MESES_CALENDARIO = 3;

/**
 * Días con eventos de cada mes del calendario (con la categoría elegida por URL, si hay).
 * Una consulta cacheada por mes, de hasta 100 eventos: alcanza para marcar los días de una
 * ciudad como Ayacucho. Si el backend falla, el mes queda sin días marcados.
 */
async function mesesCalendario(hoy: DiaISO, categoria: string | null): Promise<MesCalendario[]> {
  return Promise.all(
    mesesDelCalendario(hoy, MESES_CALENDARIO).map(async ({ mes, desde, hasta }) => {
      try {
        const pagina = await getEventos({ desde, hasta, categoria: categoria ?? undefined, size: 100 });
        return { mes, dias: diasConEventos(pagina.content, { desde, hasta }) };
      } catch (error) {
        console.error(`[agenda] No se pudieron cargar los días con eventos de ${mes}:`, error);
        return { mes, dias: [] };
      }
    }),
  );
}

/** Si el backend no responde, la agenda igual se arma (sin el nombre de la categoría elegida). */
async function categoriasSeguras(): Promise<Categoria[]> {
  try {
    return await getCategorias();
  } catch (error) {
    console.error("[agenda] No se pudieron cargar las categorías:", error);
    return [];
  }
}

export async function generateMetadata({ searchParams }: PageProps<"/agenda">): Promise<Metadata> {
  const [sp, categorias] = await Promise.all([searchParams, categoriasSeguras()]);
  const filtros = leerFiltrosAgenda(sp, categorias);
  const categoria = categorias.find((c) => c.slug === filtros.categoria) ?? null;
  const m = metadatosAgenda(filtros, categoria);

  return {
    title: m.titulo,
    description: m.descripcion,
    alternates: { canonical: m.canonical },
    openGraph: { title: m.titulo, description: m.descripcion, url: m.canonical, type: "website" },
    robots: m.indexable ? undefined : { index: false, follow: true },
  };
}

export default function AgendaPage({ searchParams }: PageProps<"/agenda">) {
  return (
    <>
      <section className="relative overflow-hidden bg-crema bg-[radial-gradient(120%_90%_at_100%_0%,var(--color-terracota-claro)_0%,transparent_55%),radial-gradient(90%_80%_at_0%_100%,var(--color-bosque-claro)_0%,transparent_60%)] pt-8 pb-6 lg:pt-14 lg:pb-10">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="mb-2.5 inline-flex items-center gap-1.5 text-[0.8rem] font-bold tracking-[0.08em] text-terracota-700 uppercase">
            <CalendarDays className="size-4" aria-hidden="true" />
            Qué hay para hacer
          </p>
          <h1 className="font-display text-[clamp(2.4rem,9vw,4.5rem)] leading-none font-bold text-bosque [&_em]:font-semibold [&_em]:text-terracota">
            Agenda de <em>Ayacucho</em>
          </h1>
          <p className="mt-3.5 mb-6 max-w-xl text-[1.05rem] text-tinta-suave lg:text-lg">
            Shows, ferias, teatro, deportes y salidas en familia. Elegí cuándo, filtrá por lo que te gusta y armá el plan.
          </p>
          <Suspense fallback={<BuscadorAgendaEsqueleto />}>
            <Buscador searchParams={searchParams} />
          </Suspense>
        </div>
      </section>

      <Suspense
        fallback={
          <>
            <FiltrosAgendaEsqueleto />
            <Resultados>
              <ResultadosAgendaEsqueleto />
            </Resultados>
          </>
        }
      >
        <FiltrosYResultados searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Buscador({ searchParams }: { searchParams: SearchParams }) {
  const [sp, categorias] = await Promise.all([searchParams, categoriasSeguras()]);
  return <BuscadorAgenda filtros={leerFiltrosAgenda(sp, categorias)} />;
}

const Resultados = ({ children }: { children: ReactNode }) => (
  <section aria-label="Eventos" className="mx-auto max-w-7xl px-5 pt-6 pb-12 lg:px-8 lg:pt-9 lg:pb-14">
    {children}
  </section>
);

async function FiltrosYResultados({ searchParams }: { searchParams: SearchParams }) {
  const [sp, categorias, rangoHoy] = await Promise.all([searchParams, categoriasSeguras(), getRangoCuando("hoy")]);
  const filtros = leerFiltrosAgenda(sp, categorias);
  const hoy = rangoHoy.desde;
  // Un día del calendario, hoy / finde / mes, o (sin nada) la agenda completa: de hoy en adelante.
  const [rangoCuando, calendario] = await Promise.all([
    filtros.cuando && !filtros.dia ? getRangoCuando(filtros.cuando) : null,
    mesesCalendario(hoy, filtros.categoria),
  ]);
  const rango = rangoAgenda(filtros, rangoCuando, hoy);

  return (
    <>
      <FiltrosAgenda filtros={filtros} categorias={categorias} calendario={calendario} hoy={hoy} />
      <Resultados>
        {/* La key hace que, al cambiar un filtro, se vea el esqueleto mientras llega la lista nueva.
            No incluye la página: con "Ver más" la lista actual queda a la vista hasta que llega la tanda. */}
        <Suspense key={urlAgenda({ ...filtros, pagina: 1 })} fallback={<ResultadosAgendaEsqueleto />}>
          <ResultadosAgenda filtros={filtros} rango={rango} hoy={hoy} calendario={calendario} />
        </Suspense>
      </Resultados>
    </>
  );
}
