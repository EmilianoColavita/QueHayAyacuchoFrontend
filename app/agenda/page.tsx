import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import { getCategorias, getRangoCuando, type Categoria } from "@/lib/api";
import { leerFiltrosAgenda, metadatosAgenda, rangoAgenda, urlAgenda } from "@/lib/agenda";
import { getMesesCalendario } from "@/lib/calendario";
import { cuandoPorDefecto } from "@/lib/cuando-por-defecto";
import { BuscadorAgenda, BuscadorAgendaEsqueleto } from "@/components/agenda/BuscadorAgenda";
import { FiltrosAgenda, FiltrosAgendaEsqueleto } from "@/components/agenda/FiltrosAgenda";
import { ResultadosAgenda, ResultadosAgendaEsqueleto } from "@/components/agenda/ResultadosAgenda";

type SearchParams = PageProps<"/agenda">["searchParams"];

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
  const leidos = leerFiltrosAgenda(sp, categorias);
  // Sin ?cuando= (ni día ni búsqueda), la agenda abre como la home: en la opción por defecto
  // (CUANDO_POR_DEFECTO de lib/site.ts). El título y el canonical siguen siendo los de /agenda.
  const filtros =
    leidos.cuando || leidos.dia || leidos.q ? leidos : { ...leidos, cuando: await cuandoPorDefecto(leidos.categoria) };
  const hoy = rangoHoy.desde;
  // Un día del calendario, una de las opciones de fecha o (con una búsqueda) de hoy en adelante.
  const [rangoCuando, calendario] = await Promise.all([
    filtros.cuando && !filtros.dia ? getRangoCuando(filtros.cuando) : null,
    getMesesCalendario(hoy, filtros.categoria),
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
