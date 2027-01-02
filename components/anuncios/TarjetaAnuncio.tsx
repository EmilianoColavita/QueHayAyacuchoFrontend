import type { Anuncio } from "@/lib/api";
import { REL_ANUNCIO, urlAnuncio } from "@/lib/anuncios";
import { CanalAnuncio, EtiquetaAuspicia, LogoComercio } from "./Auspicia";

/**
 * Anuncio en línea (espacio ENTRE_EVENTOS), con el formato de la maqueta de la socia: tarjeta
 * blanca horizontal con borde fino, el logo cuadrado a la izquierda, «Auspicia · Rubro», el nombre
 * y una línea de texto al centro, y el botón del canal (WhatsApp, Instagram o Web) a la derecha.
 * Va debajo de los eventos normales, en la columna del calendario y en la ficha del evento.
 *
 * Se adapta al ancho que tiene (container query), no al de la pantalla: en la columna lateral o
 * en el celular, el botón queda solo con el ícono.
 */
export function TarjetaAnuncio({ anuncio: a }: { anuncio: Anuncio }) {
  return (
    <a
      href={urlAnuncio(a.id)}
      target="_blank"
      rel={REL_ANUNCIO}
      className="group @container block rounded-card border border-linea bg-white transition-colors hover:border-bosque/40"
    >
      <span className="flex items-center gap-3.5 p-3.5 @lg:gap-4 @lg:px-5 @lg:py-4">
        <LogoComercio anuncio={a} className="size-13 rounded-xl text-base @lg:size-14" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <EtiquetaAuspicia rubro={a.rubro} className="text-tinta-suave" />
          <span className="leading-tight font-bold text-tinta">{a.comercio}</span>
          <span className="truncate text-sm text-tinta-suave">{a.texto}</span>
        </span>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bosque-claro text-bosque transition-colors group-hover:bg-bosque group-hover:text-crema @md:hidden">
          <CanalAnuncio anuncio={a} soloIcono iconoClassName="size-5" />
        </span>
        <span className="hidden shrink-0 @md:block">
          <CanalAnuncio
            anuncio={a}
            className="min-h-10 rounded-full px-3.5 text-bosque transition-colors group-hover:bg-bosque-claro"
            iconoClassName="size-5"
          />
        </span>
      </span>
    </a>
  );
}

