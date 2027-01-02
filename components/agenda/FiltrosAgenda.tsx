import Link from "next/link";
import { X } from "lucide-react";
import type { Categoria, DiaISO } from "@/lib/api";
import { CUANDOS, formatearDiaISO, type Cuando } from "@/lib/fechas";
import { alternar, hayFiltros, type FiltrosAgenda as Filtros, type MesCalendario } from "@/lib/agenda";
import { IconoCategoria } from "@/components/ui/IconoCategoria";
import { BotonCalendario } from "./CalendarioAgenda";
import { BarraCuando } from "./BarraCuando";

const chip =
  "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors";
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
 * Barra de filtros de la agenda (sticky bajo el header), con el formato de la maqueta de la socia:
 * la pastilla con el ícono del calendario y Hoy / Mañana / Finde / Mes / Más adelante. Cada opción
 * es un link a la agenda con ese filtro prendido o apagado: funciona sin JavaScript y Google
 * puede seguirlos.
 *
 * - El ícono abre el calendario: en celular y tablet, como hoja desde abajo; en escritorio lleva
 *   a la columna derecha.
 * - Si hay un día elegido en el calendario, se ve un chip con el día y una cruz para sacarlo.
 * - Sin fila de categorías (pedido del owner: en el celular molestaba). El filtro sigue andando por
 *   URL (?categoria=, por ejemplo desde la ficha de un evento): si está puesto, se ve un solo chip
 *   con la categoría y una cruz para sacarla.
 */
export function FiltrosAgenda({ filtros: f, categorias, calendario, hoy }: Props) {
  const categoria = f.categoria ? categorias.find((c) => c.slug === f.categoria) : undefined;
  const hrefs = Object.fromEntries(CUANDOS.map((c) => [c, alternar(f, "cuando", c)])) as Record<Cuando, string>;

  return (
    <nav aria-label="Filtros de la agenda" className="sticky top-(--alto-barra) z-30 border-b border-linea bg-crema grano">
      <div className="mx-auto flex h-(--alto-filtros) max-w-7xl items-center px-5 lg:px-8">
        <BarraCuando activo={f.cuando} hrefs={hrefs} calendario={<BotonCalendario meses={calendario} hoy={hoy} filtros={f} />}>
          {(f.dia || categoria) && <Separador />}

          {f.dia && (
            <Link href={alternar(f, "dia", f.dia)} scroll={false} className={`${chip} ${activo}`}>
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
        </BarraCuando>
      </div>
    </nav>
  );
}

/** Lugar reservado para la barra mientras se leen los filtros de la URL. */
export function FiltrosAgendaEsqueleto() {
  return (
    <div aria-hidden="true" className="sticky top-(--alto-barra) z-30 border-b border-linea bg-crema grano">
      <div className="mx-auto flex h-(--alto-filtros) max-w-7xl items-center gap-2 overflow-hidden px-5 lg:px-8">
        <span className="h-12 w-[26rem] max-w-full shrink-0 animate-pulse rounded-full bg-crema-200" />
      </div>
    </div>
  );
}
