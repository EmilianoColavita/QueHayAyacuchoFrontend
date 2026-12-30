"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { CUANDOS, type Cuando } from "@/lib/fechas";
import { ETIQUETAS_CUANDO } from "@/lib/agenda";

type Props = {
  /** Opción resaltada (bosque con texto crema); null si no hay ninguna (agenda completa o un día). */
  activo: Cuando | null;
  /** Link de cada opción: funciona sin JavaScript y Google lo puede seguir. */
  hrefs: Record<Cuando, string>;
  /** Home: en vez de navegar, cambia la lista ahí mismo. */
  alElegir?: (cuando: Cuando) => void;
  /** Ícono del calendario, a la izquierda dentro de la pastilla. */
  calendario: ReactNode;
  /** Chips que siguen a la pastilla (día elegido, categoría, limpiar). */
  children?: ReactNode;
  /** Pastilla centrada (home) o alineada a la izquierda (agenda). */
  centrada?: boolean;
};

/**
 * Barra de filtros de fecha con el formato de la maqueta de la socia: una pastilla con el ícono
 * del calendario y Hoy / Mañana / Finde / Mes / Más adelante. La usan la home y la agenda.
 *
 * En el celular, si no entra (a 360 px no entra entera), la fila scrollea de costado sin barra
 * visible, con la opción activa a la vista.
 */
export function BarraCuando({ activo, hrefs, alElegir, calendario, children, centrada = false }: Props) {
  const pista = useRef<HTMLDivElement>(null);

  // La opción activa siempre a la vista (en el celular la fila puede quedar corrida): se corre lo
  // justo, así el ícono del calendario no se esconde si no hace falta.
  useEffect(() => {
    const p = pista.current;
    const el = p?.querySelector<HTMLElement>("[aria-current='true']");
    if (!p || !el || p.scrollWidth <= p.clientWidth) return;
    const margen = 28; // lo que tapa el desvanecido de los bordes
    if (el.offsetLeft - margen < p.scrollLeft) p.scrollTo({ left: Math.max(0, el.offsetLeft - margen) });
    else if (el.offsetLeft + el.offsetWidth + margen > p.scrollLeft + p.clientWidth)
      p.scrollTo({ left: el.offsetLeft + el.offsetWidth + margen - p.clientWidth });
  }, [activo]);

  return (
    <div ref={pista} className="sin-scrollbar relative -mx-5 min-w-0 flex-1 overflow-x-auto px-5 max-lg:[mask-image:linear-gradient(90deg,transparent,#000_1.25rem,#000_calc(100%-1.25rem),transparent)] lg:mx-0 lg:px-0">
      <div className={`flex w-max min-w-full items-center gap-2 py-1 ${centrada ? "justify-center" : ""}`}>
        <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-linea bg-white p-1 shadow-[0_1px_2px_rgb(28_27_25/0.05)]">
          {calendario}
          <ul aria-label="Cuándo" className="flex items-center gap-0.5">
            {CUANDOS.map((c) => {
              const esActivo = activo === c;
              return (
                <li key={c}>
                  <Link
                    href={hrefs[c]}
                    scroll={false}
                    aria-current={esActivo ? "true" : undefined}
                    onClick={
                      alElegir
                        ? (e) => {
                            e.preventDefault();
                            alElegir(c);
                          }
                        : undefined
                    }
                    className={`inline-flex min-h-10 items-center rounded-full px-3 text-[0.95rem] font-semibold whitespace-nowrap transition-colors sm:px-4 lg:px-5 ${
                      esActivo ? "bg-bosque text-crema hover:bg-bosque-900" : "text-bosque hover:bg-crema-200"
                    }`}
                  >
                    {ETIQUETAS_CUANDO[c]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        {children}
      </div>
    </div>
  );
}
