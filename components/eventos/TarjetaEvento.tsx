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
