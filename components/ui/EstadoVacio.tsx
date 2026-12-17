import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Accion = { href: string; texto: string; Icono?: LucideIcon; estilo?: "terracota" | "bosque" | "borde" };

type EstadoVacioProps = {
  Icono: LucideIcon;
  titulo: ReactNode;
  /** Texto chico arriba del título (p. ej. "Error 404"). */
  antetitulo?: string;
  children?: ReactNode;
  acciones?: Accion[];
  /** h1 en las páginas de error; h2/h3 dentro de una sección. */
  nivel?: "h1" | "h2" | "h3";
  /** Con borde punteado y fondo blanco (dentro de una sección), o suelto (página entera). */
  recuadro?: boolean;
};

const estilos: Record<NonNullable<Accion["estilo"]>, string> = {
  terracota: "bg-terracota-700 text-white hover:bg-terracota-800",
  bosque: "bg-bosque text-crema hover:bg-bosque-900",
  borde: "border-[1.5px] border-linea bg-white text-bosque hover:border-bosque",
};

/** Estado vacío, de error o 404: ícono, título, texto y botones. */
export function EstadoVacio({
  Icono,
  titulo,
  antetitulo,
  children,
  acciones = [],
  nivel: Titulo = "h2",
  recuadro = false,
}: EstadoVacioProps) {
  return (
    <div
      className={`flex flex-col items-center px-5 py-10 text-center ${recuadro ? "rounded-card border-[1.5px] border-dashed border-linea bg-white" : ""}`}
    >
      <Icono className="mb-3 size-11 text-terracota" aria-hidden="true" />
      {antetitulo && (
        <p className="mb-2 text-xs font-bold tracking-[0.12em] text-terracota-600 uppercase">{antetitulo}</p>
      )}
      <Titulo
        className={`font-display font-bold text-balance text-bosque [&_em]:font-medium [&_em]:text-terracota ${Titulo === "h1" ? "text-[clamp(2.2rem,8vw,3.5rem)] leading-none" : "text-2xl leading-tight"}`}
      >
        {titulo}
      </Titulo>
      {children && <div className="mt-3 max-w-md text-tinta-suave">{children}</div>}
      {acciones.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {acciones.map(({ href, texto, Icono: IconoAccion, estilo = "bosque" }) => (
            <Link
              key={href}
              href={href}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold transition-colors ${estilos[estilo]}`}
            >
              {IconoAccion && <IconoAccion className="size-4.5" aria-hidden="true" />}
              {texto}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
