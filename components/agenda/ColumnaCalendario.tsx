import Link from "next/link";
import type { ReactNode } from "react";
import type { Anuncio, DiaISO } from "@/lib/api";
import type { FiltrosAgenda, MesCalendario } from "@/lib/agenda";
import { TarjetaAnuncio } from "@/components/anuncios/TarjetaAnuncio";
import { CalendarioLateral } from "./CalendarioAgenda";

/**
 * Dos columnas desde escritorio (home y agenda, como en la maqueta de la socia): los eventos a la
 * izquierda y, a la derecha, el calendario con los anuncios. En celular y tablet, una sola columna.
 */
export function ConLateral({ children, lateral }: { children: ReactNode; lateral: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10 xl:gap-12">
      <div className="min-w-0">{children}</div>
      {lateral}
    </div>
  );
}

export const TituloAuspician = ({ id }: { id: string }) => (
  <h2 id={id} className="mb-3 text-[0.78rem] font-bold tracking-[0.12em] text-tinta-suave uppercase">
    <span aria-hidden="true" className="mr-1.5 inline-block size-1.5 -translate-y-0.5 rounded-full bg-terracota" />
    Auspician
  </h2>
);

/**
 * Columna derecha de escritorio: el calendario arriba y, debajo, anuncios ENTRE_EVENTOS que no
 * estén ya en la lista (sin repetir banners). Acompaña el scroll, debajo de la barra de filtros.
 */
export function ColumnaCalendario({
  calendario,
  hoy,
  filtros,
  anuncios,
}: {
  calendario: MesCalendario[];
  hoy: DiaISO;
  filtros: FiltrosAgenda;
  anuncios: Anuncio[];
}) {
  return (
    <aside
      aria-label="Calendario y comercios que auspician"
      className="sticky top-[calc(var(--alto-barra)+var(--alto-filtros)+1.5rem)] hidden flex-col gap-6 lg:flex"
    >
      <CalendarioLateral meses={calendario} hoy={hoy} filtros={filtros} />
      {anuncios.length > 0 && (
        <section aria-labelledby="lateral-titulo">
          <TituloAuspician id="lateral-titulo" />
          <ul className="flex flex-col gap-3">
            {anuncios.map((a) => (
              <li key={a.id}>
                <TarjetaAnuncio anuncio={a} variante="compacta" />
              </li>
            ))}
          </ul>
          <Link href="/anunciar" className="mt-4 inline-block text-sm font-semibold text-terracota-600 hover:text-terracota-700 hover:underline">
            Anunciá tu comercio acá
          </Link>
        </section>
      )}
    </aside>
  );
}
