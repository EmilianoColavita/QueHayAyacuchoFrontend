import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import { formatearDia, horaEvento } from "@/lib/fechas";
import type { EventoResumen } from "@/lib/api";
import { EtiquetaDestacado } from "@/components/eventos/Etiquetas";
import { nombreLugar, urlEvento } from "@/components/eventos/TarjetaEvento";
import { Imagen } from "@/components/ui/Imagen";

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Celular (pedido del owner): el evento destacado (el que pagó ese lugar) es parte de la portada,
 * no una sección aparte. Es una tarjeta blanca montada sobre el pie del hero, con la foto, la
 * etiqueta «Destacado», el título, el día y el lugar. Desde tablet no se muestra: el destacado
 * sigue en su banner a todo el ancho.
 */
export function DestacadoPortada({ evento: e }: { evento: EventoResumen }) {
  const cuando = `${mayuscula(formatearDia(e.fechaInicio))} · ${horaEvento(e)}`;

  return (
    <div className="relative z-20 -mt-16 px-5 md:hidden">
      <Link
        href={urlEvento(e.slug)}
        className="group flex items-center gap-3.5 rounded-card bg-white p-2.5 pr-3 shadow-card-hover ring-1 ring-terracota/20"
      >
        <div className="relative aspect-square w-26 shrink-0 overflow-hidden rounded-[0.95rem]">
          <Imagen src={e.imagenUrl} alt={e.titulo} sizes="104px" variante="oscuro" inmediata />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <EtiquetaDestacado className="px-2.5! text-[0.78rem]!" />
          <h2 className="font-display line-clamp-2 text-[1.2rem] leading-tight font-bold text-bosque">{e.titulo}</h2>
          <p className="text-[0.88rem] leading-snug text-tinta-suave">{cuando}</p>
          <p className="flex max-w-full items-center gap-1 text-[0.88rem] leading-snug text-tinta-suave">
            <MapPin className="size-3.5 shrink-0 text-terracota" aria-hidden="true" />
            <span className="truncate">{nombreLugar(e)}</span>
          </p>
        </div>
        <ChevronRight className="size-5 shrink-0 text-terracota-700 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
