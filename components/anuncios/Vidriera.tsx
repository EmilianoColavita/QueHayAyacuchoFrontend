import Link from "next/link";
import type { Anuncio } from "@/lib/api";
import { REL_ANUNCIO, urlAnuncio } from "@/lib/anuncios";
import { LogoComercio } from "./Auspicia";

/**
 * Espacio VIDRIERA: tira de logos de comercios de la ciudad. Carrusel en el celular y fila que
 * se acomoda en escritorio. Liviana a propósito: logo y nombre, nada más.
 */
export function Vidriera({ anuncios, className = "" }: { anuncios: Anuncio[]; className?: string }) {
  if (anuncios.length === 0) return null;

  return (
    <aside aria-labelledby="vidriera-titulo" className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="vidriera-titulo" className="text-[0.78rem] font-bold tracking-[0.12em] text-tinta-suave uppercase">
          <span aria-hidden="true" className="mr-1.5 inline-block size-1.5 -translate-y-0.5 rounded-full bg-terracota" />
          Auspician · Vidriera de comercios
        </h2>
        <Link href="/anunciar" className="shrink-0 text-sm font-semibold text-terracota-600 hover:text-terracota-700 hover:underline">
          Sumá tu comercio
        </Link>
      </div>
      <ul className="sin-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
        {anuncios.map((a) => (
          <li key={a.id} className="shrink-0 snap-start">
            <a
              href={urlAnuncio(a.id)}
              target="_blank"
              rel={REL_ANUNCIO}
              className="flex min-h-14 items-center gap-2.5 rounded-full border border-linea bg-white py-1.5 pr-4 pl-1.5 text-[0.95rem] font-semibold text-bosque transition-colors hover:border-bosque/40 hover:bg-crema-200"
            >
              <LogoComercio anuncio={a} className="size-10 text-[0.8rem]" />
              <span className="flex flex-col leading-tight">
                {a.comercio}
                <span className="text-xs font-medium text-tinta-suave">{a.rubro}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
