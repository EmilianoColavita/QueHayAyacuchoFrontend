import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

type TituloSeccionProps = {
  id: string;
  children: ReactNode;
  /** Link "Ver más →" a la derecha. */
  verMas?: { href: string; texto?: string };
  /** Si el título es largo, en mobile el link baja a su propia línea. */
  largo?: boolean;
};

/** Título de sección con una línea fina y "Ver más →" en naranja. */
export function TituloSeccion({ id, children, verMas, largo = false }: TituloSeccionProps) {
  return (
    <div className={`mb-5 flex items-center gap-4 ${largo ? "flex-wrap gap-y-2 md:flex-nowrap" : ""}`}>
      <h2
        id={id}
        className={`font-display text-[clamp(1.6rem,4vw,2.25rem)] leading-tight font-bold text-bosque [&_em]:font-medium [&_em]:text-terracota ${largo ? "md:whitespace-nowrap" : "whitespace-nowrap"}`}
      >
        {children}
      </h2>
      <span aria-hidden="true" className={`h-px flex-1 bg-linea ${largo ? "hidden md:block" : ""}`} />
      {verMas && (
        <Link
          href={verMas.href}
          className="group inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap text-terracota-600 transition-colors hover:text-terracota"
        >
          {verMas.texto ?? "Ver más"}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
