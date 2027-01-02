import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Anuncio } from "@/lib/api";
import { REL_ANUNCIO, urlAnuncio } from "@/lib/anuncios";
import { TituloSeccion } from "@/components/ui/TituloSeccion";
import { CanalAnuncio, LogoComercio } from "./Auspicia";

/**
 * Espacio VIDRIERA, «Comercios que auspician» (maqueta de la socia): una grilla de tarjetas blancas
 * con el logo arriba (en un bloque a todo el ancho, con los colores del comercio), el rubro, el
 * nombre y el canal al que lleva. Cierra con «Tu comercio acá», que lleva a /anunciar.
 *
 * Las columnas salen del ancho disponible (container query), no de la pantalla: dos en el
 * celular y hasta cinco a lo ancho de la home (cuatro al lado del calendario de la agenda).
 */
export function ComerciosAuspician({ anuncios, className = "" }: { anuncios: Anuncio[]; className?: string }) {
  if (anuncios.length === 0) return null;

  return (
    <section aria-labelledby="auspician-titulo" className={`@container ${className}`}>
      <TituloSeccion id="auspician-titulo">
        Comercios <em>que auspician</em>
      </TituloSeccion>
      <ul className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5 @5xl:gap-4">
        {anuncios.map((a) => (
          <li key={a.id}>
            <a
              href={urlAnuncio(a.id)}
              target="_blank"
              rel={REL_ANUNCIO}
              className="group flex h-full flex-col rounded-card border border-linea bg-white p-2.5 transition duration-200 hover:-translate-y-0.5 hover:border-bosque/40 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-3"
            >
              <LogoComercio
                anuncio={a}
                ajuste="contener"
                sizes="(min-width: 1024px) 220px, 45vw"
                className="aspect-16/10 w-full rounded-xl text-3xl"
              />
              <span className="mt-3 text-xs leading-tight text-tinta-suave">{a.rubro}</span>
              <span className="mt-0.5 leading-tight font-bold text-tinta">{a.comercio}</span>
              <CanalAnuncio anuncio={a} className="mt-auto pt-3 text-sm text-bosque group-hover:underline" iconoClassName="size-4" />
            </a>
          </li>
        ))}
        <li>
          <Link
            href="/anunciar"
            className="group flex h-full min-h-44 flex-col justify-center rounded-card border-[1.5px] border-dashed border-tinta-suave/40 p-4 transition-colors hover:border-terracota-700 hover:bg-white"
          >
            <span className="font-display text-lg leading-tight font-bold text-bosque">Tu comercio acá</span>
            <span className="mt-1 text-sm leading-snug text-tinta-suave">Mostralo a quienes buscan qué hacer.</span>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-terracota-700">
              Ver espacios
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
