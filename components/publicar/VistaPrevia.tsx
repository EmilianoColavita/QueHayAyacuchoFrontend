// Vista previa en vivo de "Publicá tu evento": la misma tarjeta póster de "Este finde"
// (sin link) y una ficha con fecha, categoría y organizador.

import { CalendarDays, MapPin, Tag, Users } from "lucide-react";
import { BadgeFecha } from "@/components/eventos/BadgeFecha";
import { EtiquetaPrecio } from "@/components/eventos/Etiquetas";
import { Imagen } from "@/components/ui/Imagen";
import { formatearRangoEvento } from "@/lib/fechas";
import type { FechaISO } from "@/lib/api/types";

export interface DatosPrevia {
  titulo: string;
  rango: { inicio: FechaISO; fin: FechaISO | null } | null;
  horaAConfirmar: boolean;
  lugar: string | null;
  categoria: string | null;
  organizador: string | null;
  precio: number | null;
  gratis: boolean;
  /** URL local (blob:) de la imagen elegida. */
  imagenUrl: string | null;
}

export function VistaPrevia({ datos: d }: { datos: DatosPrevia }) {
  const titulo = d.titulo.trim() || "El nombre de tu evento";
  return (
    <div className="flex flex-col gap-3.5">
      <div className="relative isolate aspect-3/4 w-full overflow-hidden rounded-card text-white shadow-card-hover">
        {d.imagenUrl ? (
          // Imagen local recién elegida (blob:): next/image no la puede optimizar.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.imagenUrl} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
        ) : (
          <Imagen src={null} alt="tu evento" sizes="24rem" className="-z-10" />
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-transparent from-35% to-tinta/85" />
        {d.rango ? (
          <BadgeFecha fecha={d.rango.inicio} className="absolute top-3.5 left-3.5" />
        ) : (
          <span className="absolute top-3.5 left-3.5 inline-flex min-w-13 flex-col items-center rounded-xl bg-white px-2 py-1.5 leading-none text-tinta-suave uppercase shadow-card">
            <span className="sr-only">Sin fecha</span>
            <span aria-hidden="true" className="text-[0.68rem] font-bold tracking-wide">
              Día
            </span>
            <span aria-hidden="true" className="font-display my-0.5 text-2xl font-bold">
              –
            </span>
            <span aria-hidden="true" className="text-[0.68rem] font-bold tracking-wide">
              Mes
            </span>
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-5">
          <p
            className={`font-display text-2xl leading-[1.05] font-bold text-balance wrap-anywhere ${d.titulo.trim() ? "" : "italic opacity-75"}`}
          >
            {titulo}
          </p>
          <p className="flex items-center gap-1.5 text-sm text-white/90">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {d.lugar ?? "Lugar a confirmar"}
          </p>
          <div>
            <EtiquetaPrecio precio={d.precio} gratis={d.gratis} />
          </div>
        </div>
      </div>

      <dl className="grid gap-2 rounded-2xl border border-linea bg-white px-4 py-3.5 text-[0.92rem]">
        <DatoFicha icono={<CalendarDays aria-hidden="true" />} rotulo="Cuándo" vacio="Elegí la fecha">
          {d.rango && formatearRangoEvento({ fechaInicio: d.rango.inicio, fechaFin: d.rango.fin, horaAConfirmar: d.horaAConfirmar })}
        </DatoFicha>
        <DatoFicha icono={<Tag aria-hidden="true" />} rotulo="Categoría" vacio="Sin categoría">
          {d.categoria}
        </DatoFicha>
        {d.organizador && (
          <DatoFicha icono={<Users aria-hidden="true" />} rotulo="Organiza">
            {d.organizador}
          </DatoFicha>
        )}
      </dl>
    </div>
  );
}

function DatoFicha({
  icono,
  rotulo,
  vacio,
  children,
}: {
  icono: React.ReactNode;
  rotulo: string;
  vacio?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <dt className="shrink-0 pt-0.5 text-terracota [&>svg]:size-4">
        {icono}
        <span className="sr-only">{rotulo}</span>
      </dt>
      <dd className="first-letter:uppercase">{children || <span className="text-tinta-suave italic">{vacio}</span>}</dd>
    </div>
  );
}
