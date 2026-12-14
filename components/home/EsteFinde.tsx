import Link from "next/link";
import { CalendarX } from "lucide-react";
import { formatearDiaISO } from "@/lib/fechas";
import type { DiaISO, EventoResumen } from "@/lib/api";
import { TarjetaPoster } from "@/components/eventos/TarjetaEvento";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

type EsteFindeProps = { eventos: EventoResumen[]; rango: { desde: DiaISO; hasta: DiaISO } };

/** Tarjetas póster grandes: carrusel con scroll snap en mobile, grilla de 3 en desktop. */
export function EsteFinde({ eventos, rango }: EsteFindeProps) {
  const bajada =
    rango.desde === rango.hasta
      ? `Hoy, ${formatearDiaISO(rango.desde)}`
      : `Del ${formatearDiaISO(rango.desde)} al ${formatearDiaISO(rango.hasta)}`;

  return (
    <section aria-labelledby="finde-titulo" className="py-10 lg:py-14" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <TituloSeccion id="finde-titulo" verMas={{ href: "/agenda?cuando=finde" }}>
          Este <em>finde</em>
        </TituloSeccion>
        <p className="-mt-2 mb-5 text-tinta-suave">{bajada}</p>

        {eventos.length > 0 ? (
          <ul
            aria-label="Eventos de este finde"
            className="sin-scrollbar -mx-5 grid snap-x snap-mandatory scroll-px-5 auto-cols-[78%] grid-flow-col gap-4 overflow-x-auto px-5 pb-2 sm:auto-cols-[45%] lg:mx-0 lg:grid-flow-row lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0"
          >
            {eventos.map((e) => (
              <li key={e.id} className="snap-start">
                <TarjetaPoster evento={e} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 78vw" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-card bg-white px-5 py-12 text-center text-tinta-suave shadow-card">
            <CalendarX className="mx-auto mb-3 size-12 text-terracota" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold text-bosque">Todavía no hay planes para el finde</h3>
            <p className="mt-1">
              Mirá{" "}
              <Link href="/agenda" className="font-semibold text-terracota-600 underline underline-offset-4">
                lo que viene en la agenda
              </Link>
              .
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
