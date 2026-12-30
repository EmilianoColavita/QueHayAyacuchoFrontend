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
 * Contraste: el fondo es un video, así que el texto no va sobre la foto "limpia". Detrás del texto
 * hay un degradé bosque/tinta de al menos 82 % de opacidad (sube a 95 % al pie). En el peor cuadro
 * posible (un píxel blanco detrás), el fondo efectivo queda en ≈ rgb(64,93,80) o más oscuro: el blanco
 * da ≥ 6,9:1 y el crema ≥ 6,4:1 (AA pide 4,5:1 para texto chico). Todo el bloque es un link a la ficha.
 * Desde tablet no se muestra: el destacado sigue en su banner a todo el ancho.
 */
export function DestacadoPortada({ evento: e }: { evento: EventoResumen }) {
  const cuando = `${mayuscula(formatearDia(e.fechaInicio))} · ${horaEvento(e)}`;

  return (
    <Link
      href={urlEvento(e.slug)}
      className="group relative isolate z-10 block w-full px-6 pt-30 pb-16 text-left text-white focus-visible:outline-offset-[-6px] md:hidden"
    >
      {/* La foto del evento entra desde abajo y se funde con el video. */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 [mask-image:linear-gradient(180deg,transparent_0%,#000_42%)]">
        <Imagen src={e.imagenUrl} alt="" sizes="100vw" variante="oscuro" inmediata className="object-[60%_center]" />
      </div>
      {/* Velo del bloque: transparente arriba (se ve el video), ≥ 82 % detrás del texto. */}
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
    </Link>
  );
}
