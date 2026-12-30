import Link from "next/link";
import { CalendarX } from "lucide-react";
import { formatearDiaISO } from "@/lib/fechas";
import type { DiaISO, EventoResumen } from "@/lib/api";
import { GrillaDestacados } from "@/components/eventos/TarjetaDestacada";
import { FilasEventos, cuandoCorto } from "@/components/eventos/FilasEventos";
import { DestacadoFijo } from "@/components/eventos/DestacadoFijo";
import { nombreLugar } from "@/components/eventos/TarjetaEvento";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

type EsteFindeProps = { eventos: EventoResumen[]; rango: { desde: DiaISO; hasta: DiaISO }; hoy: DiaISO };

const ID_DESTACADO = "finde-destacado";

/**
 * Los eventos del finde con las reglas del owner: los destacados (pagos) en tarjeta con foto,
 * mapa y entradas; los normales, en filas FECHA | EVENTO | LUGAR. En el celular, el primer
 * destacado queda fijo arriba (franja compacta) mientras se baja por la sección.
 */
export function EsteFinde({ eventos, rango, hoy }: EsteFindeProps) {
  const bajada =
    rango.desde === rango.hasta
      ? `Hoy, ${formatearDiaISO(rango.desde)}`
      : `Del ${formatearDiaISO(rango.desde)} al ${formatearDiaISO(rango.hasta)}`;
  const destacados = eventos.filter((e) => e.destacado);
  const normales = eventos.filter((e) => !e.destacado);
  const fijo = destacados[0];

  return (
    <section aria-labelledby="finde-titulo" className="py-10 lg:py-14" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {fijo && (
          <DestacadoFijo slug={fijo.slug} titulo={fijo.titulo} cuando={cuandoCorto(fijo, hoy)} lugar={nombreLugar(fijo)} idObjetivo={ID_DESTACADO} />
        )}
        <TituloSeccion id="finde-titulo" verMas={{ href: "/agenda?cuando=finde" }}>
          Este <em>finde</em>
        </TituloSeccion>
        <p className="-mt-2 mb-5 text-tinta-suave">{bajada}</p>

        {eventos.length > 0 ? (
          <>
            <GrillaDestacados
              eventos={destacados}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              idPrimero={ID_DESTACADO}
              className="mb-8 lg:grid-cols-3 lg:gap-6"
            />
            <FilasEventos eventos={normales} hoy={hoy} etiqueta="Más eventos de este finde" />
          </>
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
