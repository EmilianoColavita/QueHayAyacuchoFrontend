import { Star } from "lucide-react";
import { formatearPrecio } from "@/lib/formato";

const base = "inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-sm leading-snug font-semibold";

/** "Gratis" en verde claro, "$5.000" en naranja claro, "Consultar precio" si no hay dato. */
export function EtiquetaPrecio({ precio, gratis }: { precio: number | null; gratis: boolean }) {
  const texto = formatearPrecio(precio, gratis) ?? "Consultar precio";
  const color = gratis ? "bg-bosque-claro text-bosque" : "bg-terracota-claro text-terracota-600";
  return <span className={`${base} ${color}`}>{texto}</span>;
}

/** Etiqueta naranja "★ Destacado". */
export function EtiquetaDestacado({ className = "" }: { className?: string }) {
  return (
    <span className={`${base} bg-terracota-700 text-white ${className}`}>
      <Star className="size-3.5 fill-current" aria-hidden="true" />
      Destacado
    </span>
  );
}

export function EtiquetaCategoria({ nombre }: { nombre: string }) {
  return <span className={`${base} bg-crema-200 text-bosque`}>{nombre}</span>;
}
