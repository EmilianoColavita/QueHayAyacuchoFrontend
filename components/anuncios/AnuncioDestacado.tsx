import { ArrowUpRight } from "lucide-react";
import type { Anuncio } from "@/lib/api";
import { REL_ANUNCIO, urlAnuncio } from "@/lib/anuncios";
import { Imagen } from "@/components/ui/Imagen";
import { EtiquetaAuspicia, LogoComercio } from "./Auspicia";

/**
 * Espacio DESTACADO_ARRIBA (un solo comercio por vez): una franja verde con el logo, el nombre y
 * el texto del comercio, y la foto a la derecha desde tablet. Va arriba de la agenda y de Lugares,
 * y en el Home después de «Este finde».
 */
export function AnuncioDestacado({ anuncio: a, className = "" }: { anuncio: Anuncio; className?: string }) {
  return (
    <aside aria-label={`Auspicia ${a.comercio}`} className={className}>
      <a
        href={urlAnuncio(a.id)}
        target="_blank"
        rel={REL_ANUNCIO}
        className="group relative isolate flex items-center gap-4 overflow-hidden rounded-card bg-bosque p-4 text-crema shadow-card transition-shadow hover:shadow-card-hover sm:p-5 md:min-h-32 md:pr-[38%]"
      >
        {a.imagenUrl && (
          <div className="absolute inset-y-0 right-0 -z-10 hidden w-[36%] md:block">
            <Imagen src={a.imagenUrl} alt="" sizes="(min-width: 1280px) 460px, 36vw" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-bosque to-transparent to-45%" />
          </div>
        )}
        <LogoComercio anuncio={a} variante="oscuro" className="size-14 text-base sm:size-16" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <EtiquetaAuspicia rubro={a.rubro} className="text-crema/85" />
          <p className="font-display text-xl leading-tight font-bold text-white sm:text-2xl">{a.comercio}</p>
          <p className="text-[0.95rem] leading-snug text-crema/90">{a.texto}</p>
        </div>
        <span
          aria-hidden="true"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-terracota-700 text-white transition-colors group-hover:bg-terracota-800 md:absolute md:right-5 md:bottom-5"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </a>
    </aside>
  );
}
