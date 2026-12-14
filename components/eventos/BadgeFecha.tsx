import { diaISO, formatearDia, partesBadge } from "@/lib/fechas";
import type { FechaISO } from "@/lib/api";

/** Badge de fecha "SÁB / 13 / DIC" (el lector de pantalla lee "sábado 13 de diciembre"). */
export function BadgeFecha({ fecha, className = "" }: { fecha: FechaISO; className?: string }) {
  const { dia, numero, mes } = partesBadge(fecha);
  return (
    <time
      dateTime={diaISO(fecha)}
      className={`inline-flex min-w-13 flex-col items-center rounded-xl bg-white px-2 py-1.5 leading-none text-bosque uppercase shadow-card ${className}`}
    >
      <span className="sr-only">{formatearDia(fecha)}</span>
      <span aria-hidden="true" className="text-[0.68rem] font-bold tracking-wide">
        {dia}
      </span>
      <span aria-hidden="true" className="font-display my-0.5 text-2xl font-bold">
        {numero}
      </span>
      <span aria-hidden="true" className="text-[0.68rem] font-bold tracking-wide">
        {mes}
      </span>
    </time>
  );
}
