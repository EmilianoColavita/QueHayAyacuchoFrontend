import Link from "next/link";
import { Clock, MapPin, Navigation, Ticket } from "lucide-react";
import { getEvento, type EventoResumen } from "@/lib/api";
import { formatearRangoEvento } from "@/lib/fechas";
import { urlComoLlegar } from "@/lib/formato";
import { Imagen } from "@/components/ui/Imagen";
import { BadgeFecha } from "./BadgeFecha";
import { EtiquetaDestacado, EtiquetaPrecio } from "./Etiquetas";
import { nombreLugar, urlEvento } from "./TarjetaEvento";

/** El resumen no trae el mapa ni las entradas: se piden a la ficha (cacheada) del destacado. */
async function detalleSeguro(slug: string) {
  try {
    return await getEvento(slug);
  } catch (error) {
    console.error(`[destacado] No se pudo cargar la ficha de ${slug}:`, error);
    return null;
  }
}

const accion =
  "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-3 focus-visible:outline-offset-2";

/**
 * Evento destacado (pago): tarjeta con foto y bien detallada, con acceso directo a «Cómo llegar»
 * (mapa) y a las entradas si el organizador cargó el link. Los eventos normales van en filas
 * (FilasEventos). El id sirve para que la franja fija del celular sepa cuándo la tarjeta salió
 * de la pantalla (DestacadoFijo).
 */
export async function TarjetaDestacada({ evento: e, sizes, id }: { evento: EventoResumen; sizes: string; id?: string }) {
  const detalle = await detalleSeguro(e.slug);
  const comoLlegar = detalle?.lugar ? urlComoLlegar(detalle.lugar) : null;
  const entradas = detalle?.linkEntradas ?? null;
  const fecha = formatearRangoEvento(e);

  return (
    <article id={id} className="group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card ring-2 ring-terracota-700/80">
      <Link href={urlEvento(e.slug)} className="flex flex-1 flex-col focus-visible:outline-offset-4">
        <div className="relative aspect-16/10 overflow-hidden">
          <Imagen
            src={e.imagenUrl}
            alt={e.titulo}
            sizes={sizes}
            className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <BadgeFecha fecha={e.fechaInicio} className="absolute top-3 left-3" />
          <EtiquetaDestacado className="absolute top-3 right-3" />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-4 pb-3">
          <h3 className="font-display text-xl leading-tight font-bold text-tinta group-hover:text-bosque">{e.titulo}</h3>
          <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
            <Clock className="size-4 shrink-0 text-terracota" aria-hidden="true" />
            <span className="first-letter:uppercase">{fecha}</span>
          </p>
          <p className="flex items-center gap-1.5 text-sm text-tinta-suave">
            <MapPin className="size-4 shrink-0 text-terracota" aria-hidden="true" />
            {nombreLugar(e)}
          </p>
        </div>
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-linea px-4 py-3">
        <EtiquetaPrecio precio={e.precio} gratis={e.gratis} />
        <div className="flex flex-wrap justify-end gap-2">
          {comoLlegar && (
            <a
              href={comoLlegar}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Cómo llegar a ${nombreLugar(e)} (abre Google Maps)`}
              className={`${accion} border border-linea text-bosque hover:border-bosque hover:bg-crema-200`}
            >
              <Navigation className="size-4" aria-hidden="true" />
              Cómo llegar
            </a>
          )}
          {entradas && (
            <a
              href={entradas}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Entradas para ${e.titulo} (abre otra página)`}
              className={`${accion} bg-terracota-700 text-white hover:bg-terracota-800`}
            >
              <Ticket className="size-4" aria-hidden="true" />
              Entradas
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/** Grilla de destacados (2 columnas desde tablet, como la maqueta de la socia). */
export function GrillaDestacados({
  eventos,
  sizes = "(min-width: 640px) 50vw, 100vw",
  idPrimero,
  className = "",
}: {
  eventos: EventoResumen[];
  sizes?: string;
  /** id de la primera tarjeta, para la franja fija del celular. */
  idPrimero?: string;
  className?: string;
}) {
  if (eventos.length === 0) return null;
  return (
    <ul aria-label="Eventos destacados" className={`grid gap-4 sm:grid-cols-2 sm:gap-5 ${className}`}>
      {eventos.map((e, i) => (
        <li key={e.id}>
          <TarjetaDestacada evento={e} sizes={sizes} id={i === 0 ? idPrimero : undefined} />
        </li>
      ))}
    </ul>
  );
}
