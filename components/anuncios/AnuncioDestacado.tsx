import type { Anuncio } from "@/lib/api";
import { REL_ANUNCIO, urlAnuncio } from "@/lib/anuncios";
import { Imagen } from "@/components/ui/Imagen";
import { CanalAnuncio, EtiquetaAuspicia, LogoComercio } from "./Auspicia";

/**
 * Espacio DESTACADO_ARRIBA (un solo comercio por vez): la versión grande de la tarjeta en línea
 * (TarjetaAnuncio), con el mismo formato de la maqueta de la socia: tarjeta blanca con borde
 * fino, el logo a la izquierda, «Auspicia · Rubro», el nombre y el texto, y el botón del canal,
 * acá lleno. Si hay foto, se ve a la derecha cuando la tarjeta es ancha. Va debajo de los eventos
 * destacados (home y agenda) y arriba de Lugares.
 */
export function AnuncioDestacado({ anuncio: a, className = "" }: { anuncio: Anuncio; className?: string }) {
  return (
    <aside aria-label={`Auspicia ${a.comercio}`} className={`@container ${className}`}>
      <a
        href={urlAnuncio(a.id)}
        target="_blank"
        rel={REL_ANUNCIO}
        className="group flex overflow-hidden rounded-card border border-linea bg-white shadow-card transition-shadow hover:shadow-card-hover"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-4 p-4 @lg:flex-row @lg:items-center @lg:gap-5 @lg:p-5">
          <span className="flex min-w-0 flex-1 items-center gap-4 @lg:gap-5">
            <LogoComercio anuncio={a} className="size-18 rounded-2xl text-xl @lg:size-22 @lg:text-2xl" sizes="128px" />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <EtiquetaAuspicia rubro={a.rubro} className="text-tinta-suave" />
              <span className="font-display text-xl leading-tight font-bold text-bosque @lg:text-2xl">{a.comercio}</span>
              <span className="leading-snug text-tinta-suave">{a.texto}</span>
            </span>
          </span>
          <CanalAnuncio
            anuncio={a}
            className="min-h-11 shrink-0 justify-center self-stretch rounded-full bg-bosque px-5 text-crema transition-colors group-hover:bg-bosque-900 @lg:self-center"
            iconoClassName="size-5"
          />
        </span>
        {a.imagenUrl && (
          <span className="relative hidden w-[30%] shrink-0 @3xl:block">
            <Imagen src={a.imagenUrl} alt="" sizes="(min-width: 1280px) 300px, 25vw" />
          </span>
        )}
      </a>
    </aside>
  );
}
