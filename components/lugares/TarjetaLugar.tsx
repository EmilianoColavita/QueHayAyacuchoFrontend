import Link from "next/link";
import { Calendar } from "lucide-react";
import type { LugarResumen } from "@/lib/api";
import { Imagen } from "@/components/ui/Imagen";

export const urlLugar = (slug: string) => `/lugares/${encodeURIComponent(slug)}`;

function cantidadEventos(n: number): string {
  if (n === 0) return "Sin próximos eventos";
  return n === 1 ? "1 próximo evento" : `${n} próximos eventos`;
}

/** Tarjeta de lugar: foto y cantidad de próximos eventos. */
export function TarjetaLugar({ lugar: l, sizes }: { lugar: LugarResumen; sizes: string }) {
  return (
    <Link
      href={urlLugar(l.slug)}
      className="group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-4/3 overflow-hidden lg:aspect-square">
        <Imagen
          src={l.imagenUrl}
          alt={l.nombre}
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="flex flex-col gap-1 px-3.5 pt-3 pb-4 lg:px-4.5 lg:pt-4 lg:pb-5">
        <h3 className="font-display text-[1.05rem] leading-tight font-bold text-tinta lg:text-xl">{l.nombre}</h3>
        <p className="flex items-center gap-1.5 text-sm text-tinta-suave lg:text-[0.95rem]">
          <Calendar className="size-3.75 shrink-0 text-terracota" aria-hidden="true" />
          {cantidadEventos(l.cantidadProximosEventos)}
        </p>
      </div>
    </Link>
  );
}
