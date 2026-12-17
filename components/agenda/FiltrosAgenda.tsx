import Link from "next/link";
import { X } from "lucide-react";
import type { Categoria } from "@/lib/api";
import { CUANDOS } from "@/lib/fechas";
import { ETIQUETAS_CUANDO, alternar, hayFiltros, type FiltrosAgenda as Filtros } from "@/lib/agenda";
import { IconoCategoria } from "@/components/ui/IconoCategoria";

const chip =
  "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors";
const inactivo = "border-linea bg-white text-bosque hover:border-bosque hover:bg-crema-200";
const activo = "border-bosque bg-bosque text-crema hover:bg-bosque-900";

const Separador = ({ className = "" }: { className?: string }) => (
  <span aria-hidden="true" className={`h-6 w-px shrink-0 bg-linea ${className}`} />
);

/**
 * Barra de filtros de la agenda (sticky bajo el header). Cada chip es un link a la agenda
 * con ese filtro prendido o apagado: funciona sin JavaScript y Google puede seguirlos.
 * En mobile es una sola fila con scroll horizontal; en desktop, las categorías van en una
 * segunda línea completa.
 */
export function FiltrosAgenda({ filtros: f, categorias }: { filtros: Filtros; categorias: Categoria[] }) {
  return (
    <nav aria-label="Filtros de la agenda" className="sticky top-16 z-30 border-b border-linea bg-crema md:top-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="sin-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 py-3 lg:mx-0 lg:flex-wrap lg:gap-y-3 lg:overflow-visible lg:px-0 lg:py-3.5">
          <ul aria-label="Cuándo" className="flex shrink-0 gap-2">
            {CUANDOS.map((c) => (
              <li key={c}>
                <Link
                  href={alternar(f, "cuando", c)}
                  scroll={false}
                  aria-current={f.cuando === c ? "true" : undefined}
                  className={`${chip} ${f.cuando === c ? activo : inactivo}`}
                >
                  {ETIQUETAS_CUANDO[c]}
                </Link>
              </li>
            ))}
          </ul>

          <Separador />

          {categorias.length > 0 && (
            <>
              <ul aria-label="Categoría" className="flex shrink-0 gap-2 lg:order-1 lg:basis-full lg:flex-wrap">
                {categorias.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={alternar(f, "categoria", c.slug)}
                      scroll={false}
                      aria-current={f.categoria === c.slug ? "true" : undefined}
                      className={`${chip} ${f.categoria === c.slug ? activo : inactivo}`}
                    >
                      <IconoCategoria icono={c.icono} />
                      {c.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
              <Separador className="lg:hidden" />
            </>
          )}

          <Link
            href={alternar(f, "gratis", true)}
            scroll={false}
            aria-current={f.gratis ? "true" : undefined}
            className={`${chip} ${f.gratis ? "border-bosque bg-bosque-claro text-bosque" : inactivo}`}
          >
            {/* Interruptor visual; el estado lo anuncia aria-current. */}
            <span
              aria-hidden="true"
              className={`relative h-[1.15rem] w-8 shrink-0 rounded-full transition-colors after:absolute after:top-[0.15rem] after:left-[0.15rem] after:size-[0.85rem] after:rounded-full after:bg-white after:shadow-card after:transition-transform ${
                f.gratis ? "bg-bosque after:translate-x-[0.85rem]" : "bg-linea"
              }`}
            />
            Sólo gratis
          </Link>

          {hayFiltros(f) && (
            <Link
              href="/agenda"
              scroll={false}
              className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-2.5 font-semibold whitespace-nowrap text-terracota-700 underline underline-offset-[3px] hover:text-tinta"
            >
              <X className="size-4" aria-hidden="true" />
              Limpiar filtros
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

/** Lugar reservado para la barra mientras se leen los filtros de la URL. */
export function FiltrosAgendaEsqueleto() {
  return (
    <div aria-hidden="true" className="sticky top-16 z-30 border-b border-linea bg-crema md:top-20">
      <div className="mx-auto flex max-w-7xl gap-2 overflow-hidden px-5 py-3 lg:px-8 lg:py-3.5">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-crema-200" />
        ))}
      </div>
    </div>
  );
}
