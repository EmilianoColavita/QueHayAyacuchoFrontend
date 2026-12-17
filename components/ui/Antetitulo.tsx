import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Texto chico en mayúsculas, naranja, con ícono, arriba de un título de página. */
export function Antetitulo({ Icono, children }: { Icono: LucideIcon; children: ReactNode }) {
  return (
    <p className="mb-3 inline-flex items-center gap-1.5 text-[0.8rem] font-bold tracking-[0.12em] text-terracota-600 uppercase">
      <Icono className="size-4" aria-hidden="true" />
      {children}
    </p>
  );
}
