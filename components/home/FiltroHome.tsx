"use client";

import { useState, type ReactNode } from "react";
import type { Cuando } from "@/lib/fechas";
import { BarraCuando } from "@/components/agenda/BarraCuando";

type Props = {
  /** La opción con la que arranca (la primera que tiene eventos: hoy, mañana o el finde). */
  inicial: Cuando;
  /** La lista ya armada en el servidor para cada opción. */
  paneles: Record<Cuando, ReactNode>;
  /** Links a la agenda con cada opción (sin JavaScript, la barra lleva ahí). */
  hrefs: Record<Cuando, string>;
  calendario: ReactNode;
  /** Columna derecha de escritorio: calendario y anuncios. */
  lateral: ReactNode;
};

/**
 * Eventos de la home con la barra Hoy / Mañana / Finde / Mes / Más adelante. Elegir una opción
 * no navega: cambia la lista ahí mismo. Las cinco listas se arman en el servidor (cacheadas como
 * la home), así la página sigue siendo estática; acá solo se elige cuál se muestra.
 */
export function FiltroHome({ inicial, paneles, hrefs, calendario, lateral }: Props) {
  const [activo, setActivo] = useState<Cuando>(inicial);

  const elegir = (c: Cuando) => {
    setActivo(c);
    // Si se eligió con la barra pegada arriba, la lista nueva arranca desde su principio.
    const seccion = document.getElementById("eventos");
    if (seccion && seccion.getBoundingClientRect().top < 0) seccion.scrollIntoView({ block: "start" });
  };

  return (
    <section id="eventos" aria-label="Eventos" className="scroll-mt-(--alto-barra)">
      <nav aria-label="Filtros de fecha" className="sticky top-(--alto-barra) z-30 border-b border-linea bg-crema grano">
        <div className="mx-auto flex h-(--alto-filtros) max-w-7xl items-center px-5 lg:px-8">
          <BarraCuando activo={activo} hrefs={hrefs} alElegir={elegir} calendario={calendario} centrada />
        </div>
      </nav>
      <div className="mx-auto max-w-7xl px-5 pt-6 pb-10 lg:px-8 lg:pt-9 lg:pb-14">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 xl:gap-12">
          <div key={activo} className="min-w-0">
            {paneles[activo]}
          </div>
          {lateral}
        </div>
      </div>
    </section>
  );
}
