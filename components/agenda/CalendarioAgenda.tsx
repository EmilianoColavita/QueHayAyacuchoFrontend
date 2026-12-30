"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { DiaISO } from "@/lib/api/types";
import { alternar, type FiltrosAgenda, type MesCalendario } from "@/lib/agenda";
import { diaDeSemana, formatearDiaISO, isoAyacucho, sumarDias, ultimoDiaDelMes, ZONA } from "@/lib/fechas";

type Props = {
  /** Meses consecutivos que se pueden recorrer (el primero es el de hoy), con sus días con eventos. */
  meses: MesCalendario[];
  hoy: DiaISO;
  filtros: FiltrosAgenda;
};

const DIAS_SEMANA = ["L", "M", "M", "J", "V", "S", "D"];
const NOMBRES_DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

const fmtMes = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, month: "long", year: "numeric" });
/** "Diciembre 2026" */
function tituloMes(mes: string): string {
  const t = fmtMes.format(new Date(isoAyacucho(`${mes}-15`, "12:00"))).replace(" de ", " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Chip corto del día elegido: "Sáb 2 ene". */
function diaCorto(dia: DiaISO): string {
  const [nombre, numero, , mes] = formatearDiaISO(dia).split(" ");
  return `${nombre.charAt(0).toUpperCase()}${nombre.slice(1, 3)} ${numero} ${mes.slice(0, 3)}`;
}

/**
 * Calendario de la agenda (formato de la maqueta de la socia): un mes por vez, con los días que
 * tienen eventos marcados. Cada día marcado es un link a la agenda de ese día (?dia=yyyy-MM-dd),
 * así funciona sin JavaScript y Google puede seguirlo; el JS solo cambia de mes.
 */
function Calendario({ meses, hoy, filtros: f, alElegir }: Props & { alElegir?: () => void }) {
  const [indice, setIndice] = useState(() => Math.max(0, f.dia ? meses.findIndex((m) => m.mes === f.dia?.slice(0, 7)) : 0));
  const mes = meses[indice];
  if (!mes) return null;

  const primero = `${mes.mes}-01`;
  const hueco = (diaDeSemana(primero) + 6) % 7; // la semana arranca el lunes
  const cantidad = Number(ultimoDiaDelMes(primero).slice(8));
  const conEventos = new Set(mes.dias);
  const dias = Array.from({ length: cantidad }, (_, i) => sumarDias(primero, i));

  const flecha =
    "grid size-10 place-items-center rounded-full border border-linea text-bosque transition-colors hover:border-bosque hover:bg-crema-200 disabled:pointer-events-none disabled:opacity-35";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-bosque" aria-live="polite">
          {tituloMes(mes.mes)}
        </h2>
        <div className="flex gap-2">
          <button type="button" className={flecha} onClick={() => setIndice(indice - 1)} disabled={indice === 0} aria-label="Mes anterior">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className={flecha}
            onClick={() => setIndice(indice + 1)}
            disabled={indice === meses.length - 1}
            aria-label="Mes siguiente"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {DIAS_SEMANA.map((d, i) => (
          <abbr key={i} title={NOMBRES_DIAS[i]} className="pb-1 text-xs font-semibold text-tinta-suave no-underline">
            {d}
          </abbr>
        ))}
        {Array.from({ length: hueco }, (_, i) => (
          <span key={`hueco-${i}`} aria-hidden="true" />
        ))}
        {dias.map((dia) => {
          const numero = Number(dia.slice(8));
          const pasado = dia < hoy;
          const elegido = dia === f.dia;
          const esHoy = dia === hoy;
          const base = `mx-auto grid size-10 place-items-center rounded-full text-[0.95rem] ${esHoy ? "ring-2 ring-bosque ring-inset" : ""}`;

          if (pasado || !conEventos.has(dia)) {
            return (
              <span key={dia} className={`${base} ${pasado ? "text-tinta-suave/45" : "text-tinta-suave"}`}>
                {numero}
              </span>
            );
          }
          return (
            <Link
              key={dia}
              href={alternar(f, "dia", dia)}
              scroll={false}
              onClick={alElegir}
              aria-current={elegido ? "date" : undefined}
              aria-label={`${formatearDiaISO(dia)}${esHoy ? ", hoy" : ""}: ${elegido ? "elegido, tocá para ver todas las fechas" : "ver los eventos"}`}
              className={`${base} font-bold transition-colors ${
                elegido ? "bg-bosque text-crema hover:bg-bosque-900" : "bg-bosque-claro text-bosque hover:bg-bosque hover:text-crema"
              }`}
            >
              {numero}
            </Link>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 text-[0.8rem] text-tinta-suave">
        <span aria-hidden="true" className="size-3 rounded-full bg-bosque-claro" />
        Los días marcados tienen eventos.
      </p>
    </div>
  );
}

/** Escritorio: tarjeta en la columna derecha de la agenda, arriba de los anuncios. */
export function CalendarioLateral(props: Props) {
  return (
    <section aria-label="Calendario" className="rounded-card border border-linea bg-white p-4 shadow-card">
      <Calendario {...props} />
    </section>
  );
}

/**
 * Celular y tablet: el calendario no ocupa lugar en la página. Es un chip más de la barra de
 * filtros («Calendario», o el día elegido) que abre el mes como una hoja desde abajo, como en la
 * maqueta de la socia. Al elegir un día, la hoja se cierra y la lista muestra ese día.
 */
export function BotonCalendario({ className = "", ...props }: Props & { className?: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cerrar = () => dialogo.current?.close();
  const elegido = props.filtros.dia;

  return (
    <>
      <button
        type="button"
        onClick={() => dialogo.current?.showModal()}
        aria-haspopup="dialog"
        className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[0.95rem] font-semibold whitespace-nowrap transition-colors ${
          elegido ? "border-bosque bg-bosque text-crema hover:bg-bosque-900" : "border-linea bg-white text-bosque hover:border-bosque hover:bg-crema-200"
        } ${className}`}
      >
        <CalendarDays className="size-4" aria-hidden="true" />
        {elegido ? diaCorto(elegido) : "Calendario"}
      </button>
      {/* Clic en el fondo (fuera de la hoja) la cierra; Escape la cierra de por sí. */}
      <dialog
        ref={dialogo}
        aria-label="Elegí un día"
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        className="hoja-calendario m-0 mt-auto w-full max-w-none rounded-t-[1.75rem] bg-crema p-0 text-tinta shadow-card-hover backdrop:bg-tinta/45"
      >
        <div className="mx-auto max-w-md px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-linea" />
          <Calendario {...props} alElegir={cerrar} />
          <button
            type="button"
            onClick={cerrar}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-bosque font-semibold text-bosque transition-colors hover:bg-bosque hover:text-crema"
          >
            <X className="size-4" aria-hidden="true" />
            Cerrar
          </button>
        </div>
      </dialog>
    </>
  );
}
