import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Ticket } from "lucide-react";
import { formatearAnio, formatearRangoEvento } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/formato";
import type { EventoResumen } from "@/lib/api";
import { EtiquetaDestacado } from "@/components/eventos/Etiquetas";
import { nombreLugar, urlEvento } from "@/components/eventos/TarjetaEvento";
import { Imagen } from "@/components/ui/Imagen";

const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Banner a todo el ancho con el evento destacado (foto a sangre, texto sobre degradé verde). */
export function BannerDestacado({ evento: e, soloEscritorio = false }: { evento: EventoResumen; soloEscritorio?: boolean }) {
  const datos = [
    { Icono: CalendarDays, texto: mayuscula(formatearRangoEvento(e)) },
    { Icono: MapPin, texto: nombreLugar(e) },
    { Icono: Ticket, texto: formatearPrecio(e.precio, e.gratis) ?? "Consultar precio" },
  ];

  return (
    <section
      aria-label="Evento destacado"
      className={`relative isolate my-6 ${soloEscritorio ? "hidden md:flex" : "flex"} min-h-104 items-end overflow-hidden bg-bosque-900 text-white md:my-10 md:min-h-120 md:items-center`}
      data-revela
    >
      <Imagen src={e.imagenUrl} alt={e.titulo} sizes="100vw" className="-z-20" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-bosque-900/20 to-bosque-900/92 to-75% md:bg-linear-to-r md:from-bosque-900/95 md:via-bosque-900/70 md:via-45% md:to-transparent md:to-85%"
      />

      <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-4 px-5 py-10 md:py-16 lg:px-8">
        <EtiquetaDestacado />
        <h2 className="font-display max-w-136 text-[clamp(2.4rem,9vw,4.75rem)] leading-[0.98] font-bold text-white">
          {e.titulo}
          <span className="mt-1 block text-[0.5em] font-medium text-terracota italic">
            Ayacucho {formatearAnio(e.fechaInicio)}
          </span>
        </h2>
        <ul className="flex max-w-136 flex-col gap-2 text-[1.05rem] text-crema md:flex-row md:flex-wrap md:gap-x-6">
          {datos.map(({ Icono, texto }) => (
            <li key={texto} className="flex items-center gap-2">
              <Icono className="size-4.5 shrink-0 text-terracota" aria-hidden="true" />
              {texto}
            </li>
          ))}
        </ul>
        <Link
          href={urlEvento(e.slug)}
          className="mt-1.5 inline-flex min-h-11 items-center gap-2 rounded-full bg-terracota-700 px-5 font-semibold text-white transition-colors hover:bg-terracota-800"
        >
          Ver más <span className="sr-only">sobre {e.titulo}</span>
          <ArrowRight className="size-4.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
