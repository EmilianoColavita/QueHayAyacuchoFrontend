import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { formatearDia, horaEvento } from "@/lib/fechas";
import type { EventoResumen } from "@/lib/api";
import { EtiquetaDestacado } from "@/components/eventos/Etiquetas";
import { nombreLugar, urlEvento } from "@/components/eventos/TarjetaEvento";
import { Imagen } from "@/components/ui/Imagen";

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Celular (pedido del owner, referencia 7.png): el evento destacado (el que pagó ese lugar) es parte
 * de la portada, integrado en la parte baja del hero: la etiqueta «Destacado», el título grande en
 * Fraunces blanco y debajo la fecha · hora y el lugar. La foto del evento se funde hacia arriba con
 * el video del hero. La imagen del owner es solo referencia de composición: colores, letras,
 * etiqueta e íconos son los nuestros.
 *
 * Foto y contraste (pedido del owner: la foto se veía demasiado transparente): la foto va entera,
 * sin velo, en la parte de arriba del bloque (solo se funde con el video en el borde de arriba). El
 * degradé oscuro va solo detrás del texto, abajo: sube de transparente a 85 % de bosque justo donde
 * empieza la etiqueta y llega a 96 % de tinta al pie. En el peor cuadro posible (un píxel blanco
 * detrás), el fondo efectivo del texto queda en ≈ rgb(57,88,75) o más oscuro (medido): el blanco da ≥ 7,8:1 y
 * el crema ≥ 7,3:1 (AA pide 4,5:1 para texto chico). Todo el bloque es un link a la ficha.
 * Desde tablet no se muestra: el destacado sigue en su banner a todo el ancho.
 */
export function DestacadoPortada({ evento: e }: { evento: EventoResumen }) {
  const cuando = `${mayuscula(formatearDia(e.fechaInicio))} · ${horaEvento(e)}`;

  return (
    <Link
      href={urlEvento(e.slug)}
      className="group relative isolate z-10 block w-full pt-40 text-left text-white focus-visible:outline-offset-[-6px] md:hidden"
    >
      {/* La foto del evento, nítida; solo el borde de arriba se funde con el video. */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 [mask-image:linear-gradient(180deg,transparent_0%,#000_26%)]">
        <Imagen src={e.imagenUrl} alt="" sizes="100vw" variante="oscuro" inmediata className="object-[60%_center]" />
      </div>

      <div className="relative px-6 pt-12 pb-16">
        {/* El degradé oscuro, solo detrás del texto: ≥ 85 % desde donde empieza la etiqueta. */}
        <div aria-hidden="true" className="velo-destacado-portada absolute inset-0 -z-10" />
        <EtiquetaDestacado />
        <h2 className="font-display mt-3 line-clamp-3 text-[2.15rem] leading-[1.02] font-bold text-white [text-shadow:0_1px_10px_rgb(28_27_25/0.4)]">
          {e.titulo}
        </h2>
        <p className="mt-4 flex items-center gap-2.5 text-[1.02rem] text-crema">
          <CalendarDays className="size-5 shrink-0 text-terracota" aria-hidden="true" />
          {cuando}
        </p>
        <p className="mt-1.5 flex items-center gap-2.5 text-[1.02rem] text-crema">
          <MapPin className="size-5 shrink-0 text-terracota" aria-hidden="true" />
          <span className="truncate">{nombreLugar(e)}</span>
        </p>
      </div>
    </Link>
  );
}
