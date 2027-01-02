import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { DiaISO, EventoResumen } from "@/lib/api";
import { diaISO, formatearDiaISO, horaEvento, sumarDias } from "@/lib/fechas";
import { nombreLugar, urlEvento } from "./TarjetaEvento";

const UN_DIA_MS = 24 * 60 * 60 * 1000;
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Partes de la columna FECHA: "Viernes" · "1" · "ene" · "Viernes 1 de enero". */
function partesFecha(e: EventoResumen) {
  const dia = diaISO(e.fechaInicio);
  const [semana, numero, , mes] = formatearDiaISO(dia).split(" ");
  return { dia, semana: mayuscula(semana), numero, mes, larga: mayuscula(formatearDiaISO(dia)) };
}

/** "21:00 h", "Hora a confirmar" o, para una fiesta de varios días, "Hasta el domingo 4 de enero". */
function cuandoEvento(e: EventoResumen): string {
  if (e.fechaFin && new Date(e.fechaFin).getTime() - new Date(e.fechaInicio).getTime() > UN_DIA_MS) {
    return `Hasta el ${formatearDiaISO(diaISO(e.fechaFin))}`;
  }
  return e.horaAConfirmar ? horaEvento(e) : `${horaEvento(e)} h`;
}

/** Texto corto de cuándo para la franja fija del destacado: "Hoy · 21:30 h", "Sáb 2 ene · 21:00 h". */
export function cuandoCorto(e: EventoResumen, hoy: DiaISO): string {
  const f = partesFecha(e);
  const dia = f.dia === hoy ? "Hoy" : f.dia === sumarDias(hoy, 1) ? "Mañana" : `${f.semana.slice(0, 3)} ${f.numero} ${f.mes.slice(0, 3)}`;
  return `${dia} · ${cuandoEvento(e)}`;
}

type Props = {
  eventos: EventoResumen[];
  /** Para marcar «Hoy» y «Mañana» en la columna de la fecha. */
  hoy?: DiaISO;
  /** Título accesible de la lista. */
  etiqueta: string;
  className?: string;
};

/**
 * Eventos normales (publicados gratis): solo la información, en una lista vertical tipo tabla
 * con columnas FECHA | EVENTO | LUGAR y filas separadas por líneas finas (referencia del owner).
 * En el celular la fila se reacomoda sin scroll horizontal: la fecha en un bloque a la izquierda
 * y, al lado, el título grande y el lugar. Toda la fila es el link a la ficha del evento.
 * Los destacados (pagos) no van acá: tienen su tarjeta con foto (TarjetaDestacada).
 */
export function FilasEventos({ eventos, hoy, etiqueta, className = "" }: Props) {
  if (eventos.length === 0) return null;
  const columnas = "md:grid-cols-[10.5rem_minmax(0,1fr)_minmax(0,15rem)] md:gap-6";

  return (
    <div className={className}>
      {/* Encabezado de la "tabla": solo visual (cada fila ya dice qué es cada dato). */}
      <div
        aria-hidden="true"
        className={`hidden border-y border-tinta/70 py-3 text-xs font-semibold tracking-[0.1em] text-tinta-suave uppercase md:grid ${columnas}`}
      >
        <span>Fecha</span>
        <span>Evento</span>
        <span>Lugar</span>
      </div>
      <ul aria-label={etiqueta} className="border-t border-tinta/70 md:border-t-0">
        {eventos.map((e) => {
          const f = partesFecha(e);
          const marca = hoy ? (f.dia === hoy ? "Hoy" : f.dia === sumarDias(hoy, 1) ? "Mañana" : null) : null;
          return (
            <li key={e.id} className="border-b border-linea">
              <Link
                href={urlEvento(e.slug)}
                className={`group grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-x-4 py-4 transition-colors hover:bg-crema-200/70 md:items-baseline md:py-5 ${columnas}`}
              >
                {/* Fecha: bloque compacto en el celular, texto en dos líneas desde tablet. */}
                <span className="row-span-2 self-start text-center md:row-span-1 md:text-left">
                  <span className="block text-[0.7rem] font-bold tracking-[0.08em] text-terracota-700 uppercase md:hidden">
                    {marca ?? f.semana.slice(0, 3)}
                  </span>
                  <span className="font-display block text-[1.9rem] leading-none font-bold text-bosque md:hidden">{f.numero}</span>
                  <span className="block text-[0.78rem] font-semibold text-tinta-suave md:hidden">{f.mes.slice(0, 3)}</span>
                  <span className="hidden text-[0.95rem] leading-snug md:block">
                    <span className="font-semibold text-tinta">
                      {f.semana} {f.numero}
                    </span>
                    {marca && (
                      <span className="ml-2 rounded-full bg-terracota-700 px-2 py-px text-[0.72rem] font-semibold text-white">{marca}</span>
                    )}
                    <br />
                    <span className="text-tinta-suave">de {f.mes}</span>
                  </span>
                </span>

                <span className="min-w-0">
                  <span className="font-display block text-[1.3rem] leading-tight font-semibold text-tinta transition-colors group-hover:text-bosque md:text-[1.65rem]">
                    {e.titulo}
                  </span>
                  <span className="mt-1 block text-sm text-tinta-suave md:hidden">
                    {cuandoEvento(e)} · {nombreLugar(e)}
                  </span>
                  <span className="mt-0.5 hidden text-sm text-tinta-suave md:block">{cuandoEvento(e)}</span>
                </span>

                <span className="hidden items-center justify-between gap-3 text-[0.98rem] text-tinta md:flex">
                  <span className="truncate">{nombreLugar(e)}</span>
                  <ArrowRight
                    className="size-4 shrink-0 text-terracota-600 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    aria-hidden="true"
                  />
                </span>
                <span className="sr-only">, {f.larga}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Esqueleto de unas filas (estado "cargando"). */
export function FilasEventosEsqueleto({ filas = 5 }: { filas?: number }) {
  return (
    <ul aria-hidden="true" className="border-t border-tinta/70">
      {Array.from({ length: filas }, (_, i) => (
        <li key={i} className="flex items-center gap-4 border-b border-linea py-4 md:py-5">
          <span className="h-12 w-14 shrink-0 animate-pulse rounded-xl bg-crema-200 md:h-9 md:w-36" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-6 w-3/4 animate-pulse rounded-full bg-crema-200" />
            <span className="h-3.5 w-1/3 animate-pulse rounded-full bg-crema-200" />
          </span>
        </li>
      ))}
    </ul>
  );
}
