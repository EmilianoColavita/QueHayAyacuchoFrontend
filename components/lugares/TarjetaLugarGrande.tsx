import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { formatearDia, partesBadge } from "@/lib/fechas";
import { textoProximosEventos } from "@/lib/formato";
import type { EventoResumen, LugarResumen } from "@/lib/api";
import { Imagen } from "@/components/ui/Imagen";
import { PildoraEventos } from "./PildoraEventos";
import { urlLugar } from "./TarjetaLugar";

type Props = {
  lugar: LugarResumen;
  /** Los primeros eventos que se vienen en el lugar (la tarjeta muestra hasta 2). */
  proximos: EventoResumen[];
  sizes: string;
};

/** Tarjeta del listado de lugares: foto con el nombre encima y lo que "se viene" abajo. */
export function TarjetaLugarGrande({ lugar: l, proximos, sizes }: Props) {
  const hay = l.cantidadProximosEventos > 0;

  return (
    <Link
      href={urlLugar(l.slug)}
      aria-label={`${l.nombre}: ${textoProximosEventos(l.cantidadProximosEventos).toLowerCase()}`}
      className="group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative isolate aspect-4/3 overflow-hidden bg-bosque text-white">
        <Imagen
          src={l.imagenUrl}
          alt={`Foto de ${l.nombre}`}
          sizes={sizes}
          variante="oscuro"
          className={`-z-10 transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${hay ? "" : "saturate-[.55]"}`}
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-transparent from-35% to-tinta/85" />
        <PildoraEventos cantidad={l.cantidadProximosEventos} className="absolute top-3.5 left-3.5" />
        <div className="absolute inset-x-0 bottom-0 p-4.5 lg:p-5">
          <h2 className="font-display text-[clamp(1.5rem,5vw,1.85rem)] leading-tight font-bold text-balance text-white">
            {l.nombre}
          </h2>
          {l.direccion && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[0.92rem] text-white/90">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {l.direccion}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4.5 pt-4 pb-4.5 lg:px-5">
        <p className="mb-1 text-xs font-bold tracking-widest text-tinta-suave uppercase">Se viene</p>
        {proximos.length > 0 ? (
          <ul>
            {proximos.slice(0, 2).map((e) => {
              const p = partesBadge(e.fechaInicio);
              return (
                <li key={e.id} className="flex items-center gap-3 border-t border-linea py-2 first:border-t-0">
                  <time
                    dateTime={e.fechaInicio}
                    className="flex min-w-11.5 shrink-0 flex-col items-center rounded-[0.6rem] bg-crema-200 px-1.5 py-1 leading-none text-bosque"
                  >
                    <span className="sr-only">{formatearDia(e.fechaInicio)}</span>
                    <span aria-hidden="true" className="text-[0.62rem] font-bold tracking-wide">
                      {p.dia}
                    </span>
                    <span aria-hidden="true" className="font-display mt-0.5 text-lg font-bold">
                      {p.numero}
                    </span>
                  </time>
                  <span className="min-w-0 truncate font-medium text-tinta">{e.titulo}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-1 text-[0.95rem] text-tinta-suave">Por ahora no hay eventos cargados acá.</p>
        )}
        <span
          aria-hidden="true"
          className="mt-auto inline-flex items-center gap-1 pt-3.5 font-semibold text-terracota-600"
        >
          {hay ? "Ver todos sus eventos" : "Conocé el lugar"}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
