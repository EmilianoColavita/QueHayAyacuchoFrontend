import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { formatearRangoEvento } from "@/lib/fechas";
import type { EventoResumen } from "@/lib/api";
import { BadgeFecha } from "@/components/eventos/BadgeFecha";
import { EtiquetaDestacado, EtiquetaPrecio } from "@/components/eventos/Etiquetas";
import { nombreLugar, urlEvento } from "@/components/eventos/TarjetaEvento";
import { Imagen } from "@/components/ui/Imagen";

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Home en el celular (pedido del owner): lo primero que se ve es SOLO el evento destacado, el que
 * pagó por ese lugar, a pantalla casi completa y sin nada más alrededor. El buscador y el resto
 * del contenido vienen después. Desde tablet no se muestra: queda la home de siempre, con el
 * destacado en su banner.
 *
 * La barra superior flota encima (como sobre el video del hero), por eso el padding de arriba.
 */
export function DestacadoMovil({ evento: e }: { evento: EventoResumen }) {
  return (
    <section
      aria-labelledby="destacado-movil-titulo"
      className="relative isolate flex h-[80svh] max-h-180 min-h-128 items-end overflow-hidden bg-bosque-900 pt-(--alto-barra) text-white md:hidden"
    >
      <Imagen src={e.imagenUrl} alt={e.titulo} sizes="100vw" variante="oscuro" inmediata className="-z-20" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-transparent from-30% to-bosque-900/95 to-80%" />

      <div className="flex w-full flex-col items-start gap-3 px-5 pt-6 pb-9">
        <div className="flex items-center gap-2.5">
          <BadgeFecha fecha={e.fechaInicio} />
          <EtiquetaDestacado />
        </div>
        <h2 id="destacado-movil-titulo" className="font-display text-[clamp(2.2rem,10vw,3rem)] leading-[1.02] font-bold text-balance">
          <Link href={urlEvento(e.slug)} className="after:absolute after:inset-0">
            {e.titulo}
          </Link>
        </h2>
        <ul className="flex flex-col gap-1.5 text-[1.02rem] text-crema">
          <li className="flex items-center gap-2">
            <CalendarDays className="size-4.5 shrink-0 text-terracota" aria-hidden="true" />
            {mayuscula(formatearRangoEvento(e))}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4.5 shrink-0 text-terracota" aria-hidden="true" />
            {nombreLugar(e)}
          </li>
        </ul>
        <div className="mt-1 flex w-full items-center justify-between gap-3">
          <EtiquetaPrecio precio={e.precio} gratis={e.gratis} />
          <span
            aria-hidden="true"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracota-700 px-5 font-semibold text-white"
          >
            Ver el evento
            <ArrowRight className="size-4.5" />
          </span>
        </div>
      </div>
    </section>
  );
}
