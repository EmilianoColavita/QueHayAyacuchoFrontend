import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { horaEvento } from "@/lib/fechas";
import type { EventoResumen } from "@/lib/api";
import { Imagen } from "@/components/ui/Imagen";
import { BadgeFecha } from "./BadgeFecha";
import { EtiquetaCategoria, EtiquetaDestacado, EtiquetaPrecio } from "./Etiquetas";

export const urlEvento = (slug: string) => `/eventos/${encodeURIComponent(slug)}`;
export const nombreLugar = (e: Pick<EventoResumen, "lugar">) => e.lugar?.nombre ?? "Lugar a confirmar";
const hora = (e: EventoResumen) => (e.horaAConfirmar ? horaEvento(e) : `${horaEvento(e)} h`);

/** Tarjeta clásica: foto arriba (con badge de fecha) y datos abajo. */
export function TarjetaEvento({ evento: e, sizes }: { evento: EventoResumen; sizes: string }) {
  return (
    <Link
      href={urlEvento(e.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-16/10 overflow-hidden">
        <Imagen src={e.imagenUrl} alt={e.titulo} sizes={sizes} />
        <BadgeFecha fecha={e.fechaInicio} className="absolute top-3 left-3" />
        {e.destacado && <EtiquetaDestacado className="absolute top-3 right-3" />}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="font-display text-lg leading-tight font-bold text-tinta">{e.titulo}</h3>
        <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
          <MapPin className="size-4 shrink-0 text-terracota" aria-hidden="true" />
          {nombreLugar(e)}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
          <Clock className="size-4 shrink-0 text-terracota" aria-hidden="true" />
          {hora(e)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <EtiquetaCategoria nombre={e.categoria.nombre} />
          <EtiquetaPrecio precio={e.precio} gratis={e.gratis} />
        </div>
      </div>
    </Link>
  );
}

/** Tarjeta póster: la foto ocupa toda la tarjeta y el texto va en blanco sobre un degradé oscuro. */
export function TarjetaPoster({ evento: e, sizes }: { evento: EventoResumen; sizes: string }) {
  return (
    <Link
      href={urlEvento(e.slug)}
      className="group relative isolate block aspect-3/4 overflow-hidden rounded-card text-white shadow-card lg:aspect-4/5"
    >
      <Imagen
        src={e.imagenUrl}
        alt={e.titulo}
        sizes={sizes}
        className="-z-10 transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      {/* Degradé para que el texto blanco tenga contraste sobre cualquier foto. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-transparent from-35% to-tinta/85" />
      <BadgeFecha fecha={e.fechaInicio} className="absolute top-3.5 left-3.5" />
      {e.destacado && <EtiquetaDestacado className="absolute top-3.5 right-3.5" />}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5 lg:p-6">
        <h3 className="font-display text-2xl leading-[1.05] font-bold text-balance lg:text-[1.85rem]">{e.titulo}</h3>
        <p className="flex items-center gap-1.5 text-sm text-white/90">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {nombreLugar(e)}
        </p>
        <div>
          <EtiquetaPrecio precio={e.precio} gratis={e.gratis} />
        </div>
      </div>
    </Link>
  );
}
