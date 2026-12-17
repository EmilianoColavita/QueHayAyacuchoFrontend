import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CloudOff, Newspaper } from "lucide-react";
import { getNoticias, type NoticiaResumen, type Pagina } from "@/lib/api";
import { Antetitulo } from "@/components/ui/Antetitulo";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { TarjetaNoticia } from "@/components/noticias/TarjetaNoticia";

const POR_PAGINA = 10;
const descripcion =
  "Noticias culturales de Ayacucho: obras, fiestas, ferias, deporte local y todo lo que pasa en la ciudad.";

/** `?pagina=` es 1-based para la gente; la API es base 0. Cualquier valor raro → página 1. */
function numeroDePagina(valor: string | string[] | undefined): number {
  const n = Number(Array.isArray(valor) ? valor[0] : valor);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

const urlPagina = (n: number) => (n <= 1 ? "/noticias" : `/noticias?pagina=${n}`);

export async function generateMetadata({ searchParams }: PageProps<"/noticias">): Promise<Metadata> {
  const pagina = numeroDePagina((await searchParams).pagina);
  const titulo = pagina > 1 ? `Noticias de Ayacucho (página ${pagina})` : "Noticias de Ayacucho";
  return {
    title: titulo,
    description: descripcion,
    openGraph: { title: titulo, description: descripcion, url: urlPagina(pagina) },
    alternates: { canonical: urlPagina(pagina) },
  };
}

export default function NoticiasPage({ searchParams }: PageProps<"/noticias">) {
  return (
    <div className="pb-14">
      <header className="mx-auto max-w-7xl px-5 pt-9 pb-5 lg:px-8 lg:pt-14 lg:pb-6">
        <Antetitulo Icono={Newspaper}>Novedades</Antetitulo>
        <h1 className="font-display text-[clamp(2.6rem,10vw,5rem)] leading-none font-bold text-bosque [&_em]:font-medium [&_em]:text-terracota">
          Noticias de <em>Ayacucho</em>
        </h1>
        <p className="mt-4 max-w-136 text-lg text-tinta-suave">
          Lo que pasa en la cultura de la ciudad: obras, fiestas, ferias y deporte local.
        </p>
      </header>

      <section aria-label="Listado de noticias" className="mx-auto max-w-7xl px-5 pt-4 lg:px-8">
        <Suspense fallback={<Esqueleto />}>
          {searchParams.then(({ pagina }) => (
            <Listado pagina={numeroDePagina(pagina)} />
          ))}
        </Suspense>
      </section>
    </div>
  );
}

async function Listado({ pagina }: { pagina: number }) {
  let datos: Pagina<NoticiaResumen>;
  try {
    datos = await getNoticias(pagina - 1, POR_PAGINA);
  } catch (error) {
    console.error("[noticias] No se pudieron cargar las noticias:", error);
    return (
      <EstadoVacio
        Icono={CloudOff}
        titulo="No pudimos cargar las noticias"
        recuadro
        acciones={[{ href: "/agenda", texto: "Ir a la agenda", estilo: "borde" }]}
      >
        <p>Probá de nuevo en un rato. Mientras tanto, la agenda sigue disponible.</p>
      </EstadoVacio>
    );
  }

  if (datos.content.length === 0) {
    return pagina > 1 ? (
      <EstadoVacio
        Icono={Newspaper}
        titulo="No hay más noticias"
        recuadro
        acciones={[{ href: "/noticias", texto: "Volver a las últimas", Icono: ArrowLeft, estilo: "bosque" }]}
      >
        <p>Esta página quedó vacía. Las noticias más nuevas están al principio.</p>
      </EstadoVacio>
    ) : (
      <EstadoVacio
        Icono={Newspaper}
        titulo="Todavía no hay noticias"
        recuadro
        acciones={[{ href: "/agenda", texto: "Ver la agenda", estilo: "bosque" }]}
      >
        <p>Muy pronto vas a encontrar acá las novedades culturales de Ayacucho.</p>
      </EstadoVacio>
    );
  }

  const [primera, ...resto] = datos.content;
  const portada = pagina === 1;

  return (
    <>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {portada && (
          <li className="sm:col-span-2 lg:col-span-3">
            <TarjetaNoticia noticia={primera} principal sizes="(min-width: 1024px) 60vw, 100vw" />
          </li>
        )}
        {(portada ? resto : datos.content).map((n) => (
          <li key={n.id}>
            <TarjetaNoticia noticia={n} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
          </li>
        ))}
      </ul>

      {datos.totalPages > 1 && (
        <nav aria-label="Páginas de noticias" className="mt-10 flex items-center justify-between gap-4">
          {pagina > 1 ? (
            <Link
              href={urlPagina(pagina - 1)}
              rel="prev"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-linea bg-white px-5 font-semibold text-bosque transition-colors hover:border-bosque"
            >
              <ArrowLeft className="size-4.5" aria-hidden="true" />
              Más nuevas
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-tinta-suave">
            Página {pagina} de {datos.totalPages}
          </p>
          {pagina < datos.totalPages ? (
            <Link
              href={urlPagina(pagina + 1)}
              rel="next"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
            >
              Más viejas
              <ArrowRight className="size-4.5" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

/** Mientras carga: tarjetas grises con la misma forma. */
function Esqueleto() {
  return (
    <div role="status" aria-label="Cargando noticias" className="grid animate-pulse gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      <div className="aspect-1200/630 rounded-card bg-crema-200 sm:col-span-2 lg:col-span-3 lg:aspect-auto lg:h-96" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="aspect-4/3 rounded-card bg-crema-200" />
      ))}
    </div>
  );
}
