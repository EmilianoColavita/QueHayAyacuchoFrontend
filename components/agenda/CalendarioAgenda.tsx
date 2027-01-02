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

/** id de la tarjeta del calendario en la columna derecha (escritorio). */
const ID_LATERAL = "calendario-lateral";
const ESCRITORIO = "(min-width: 1024px)";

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
    <section
      id={ID_LATERAL}
      tabIndex={-1}
      aria-label="Calendario"
      className="rounded-card border border-linea bg-white p-4 shadow-card transition-shadow focus:ring-2 focus:ring-terracota-700 focus:outline-none"
    >
      <Calendario {...props} />
    </section>
  );
}

/**
 * Ícono de calendario a la izquierda de la barra Hoy / Mañana / Finde… (como en la maqueta de la socia).
 * - Celular y tablet: abre el mes como una hoja desde abajo. Al elegir un día, la hoja se cierra
 *   y la agenda muestra ese día.
 * - Escritorio: el calendario ya está a la derecha; el ícono lleva el foco ahí.
 * Con un día elegido, el ícono queda resaltado (bosque).
 */
export function BotonCalendario({ className = "", ...props }: Props & { className?: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cerrar = () => dialogo.current?.close();
  const elegido = props.filtros.dia;
  const abrir = () => {
    const lateral = document.getElementById(ID_LATERAL);
    if (lateral && lateral.offsetParent !== null && window.matchMedia(ESCRITORIO).matches) {
      lateral.scrollIntoView({ block: "nearest", behavior: "smooth" });
      lateral.focus({ preventScroll: true });
      return;
    }
    dialogo.current?.showModal();
  };

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        aria-label={elegido ? `Calendario (elegido: ${formatearDiaISO(elegido)})` : "Abrir el calendario"}
        className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors ${
          elegido ? "bg-bosque text-crema hover:bg-bosque-900" : "text-bosque hover:bg-crema-200"
        } ${className}`}
      >
        <CalendarDays className="size-5" aria-hidden="true" />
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
