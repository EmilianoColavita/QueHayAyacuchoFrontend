import Link from "next/link";
import { X } from "lucide-react";
import type { Categoria, DiaISO } from "@/lib/api";
import { CUANDOS, formatearDiaISO } from "@/lib/fechas";
import { ETIQUETAS_CUANDO, alternar, hayFiltros, type FiltrosAgenda as Filtros, type MesCalendario } from "@/lib/agenda";
import { IconoCategoria } from "@/components/ui/IconoCategoria";
import { BotonCalendario } from "./CalendarioAgenda";

const chip =
  "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors";
const inactivo = "border-linea bg-white text-bosque hover:border-bosque hover:bg-crema-200";
const activo = "border-bosque bg-bosque text-crema hover:bg-bosque-900";

const Separador = ({ className = "" }: { className?: string }) => (
  <span aria-hidden="true" className={`h-6 w-px shrink-0 bg-linea ${className}`} />
);

type Props = {
  filtros: Filtros;
  /** Solo para mostrar el nombre de la categoría elegida por URL (?categoria=). */
  categorias: Categoria[];
  calendario: MesCalendario[];
  hoy: DiaISO;
};

/**
 * Barra de filtros de la agenda (sticky bajo el header). Cada chip es un link a la agenda con ese
 * filtro prendido o apagado: funciona sin JavaScript y Google puede seguirlos.
 *
 * - Hoy / Este finde / Este mes. En celular y tablet, además, el chip «Calendario» que abre el mes
 *   como hoja (en escritorio el calendario está en la columna derecha).
 * - Sin fila de categorías (pedido del owner: en el celular molestaba). El filtro sigue andando por
 *   URL (?categoria=, por ejemplo desde la ficha de un evento): si está puesto, se ve un solo chip
 *   con la categoría y una cruz para sacarla.
 */
export function FiltrosAgenda({ filtros: f, categorias, calendario, hoy }: Props) {
  const categoria = f.categoria ? categorias.find((c) => c.slug === f.categoria) : undefined;

  return (
    <nav aria-label="Filtros de la agenda" className="sticky top-(--alto-barra) z-30 border-b border-linea bg-crema grano">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="sin-scrollbar -mx-5 flex h-(--alto-filtros) items-center gap-2 overflow-x-auto px-5 lg:mx-0 lg:px-0">
          <BotonCalendario meses={calendario} hoy={hoy} filtros={f} className="lg:hidden" />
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

          {(f.dia || categoria) && <Separador />}

          {/* El día elegido en el calendario lateral (escritorio; en el celular ya lo dice el chip «Calendario»). */}
          {f.dia && (
            <Link href={alternar(f, "dia", f.dia)} scroll={false} className={`${chip} ${activo} hidden lg:inline-flex`}>
              <span className="first-letter:uppercase">{formatearDiaISO(f.dia)}</span>
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">(sacar el día)</span>
            </Link>
          )}

          {categoria && (
            <Link href={alternar(f, "categoria", categoria.slug)} scroll={false} className={`${chip} ${activo}`}>
              <IconoCategoria icono={categoria.icono} />
              {categoria.nombre}
              <X className="size-4" aria-hidden="true" />
              <span className="sr-only">(sacar la categoría)</span>
            </Link>
          )}

          {hayFiltros(f) && (
            <Link
              href="/agenda"
              scroll={false}
              className="ml-auto inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-2.5 font-semibold whitespace-nowrap text-terracota-700 underline underline-offset-[3px] hover:text-tinta"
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
    <div aria-hidden="true" className="sticky top-(--alto-barra) z-30 border-b border-linea bg-crema grano">
      <div className="mx-auto flex h-(--alto-filtros) max-w-7xl items-center gap-2 overflow-hidden px-5 lg:px-8">
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-crema-200" />
        ))}
      </div>
    </div>
  );
}
