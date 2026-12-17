import { CalendarDays, CalendarOff } from "lucide-react";
import { textoProximosEventos } from "@/lib/formato";

/** Píldora blanca "N próximos eventos" (apagada si no hay). */
export function PildoraEventos({ cantidad, className = "" }: { cantidad: number; className?: string }) {
  if (cantidad === 0) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-crema-200 px-3 py-1.5 text-sm font-semibold text-tinta-suave ${className}`}
      >
        <CalendarOff className="size-4" aria-hidden="true" />
        {textoProximosEventos(0)}
      </span>
    );
  }
  const [numero, ...resto] = textoProximosEventos(cantidad).split(" ");
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-bosque shadow-card ${className}`}
    >
      <CalendarDays className="size-4 text-terracota" aria-hidden="true" />
      <strong className="font-display text-[1.05rem] font-bold">{numero}</strong> {resto.join(" ")}
    </span>
  );
}
