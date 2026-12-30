import { ArrowUpRight } from "lucide-react";
import type { Anuncio } from "@/lib/api";
import { REL_ANUNCIO, urlAnuncio } from "@/lib/anuncios";
import { Imagen } from "@/components/ui/Imagen";
import { EtiquetaAuspicia, LogoComercio } from "./Auspicia";

type Props = {
  anuncio: Anuncio;
  /**
   * "grilla": del mismo alto que una TarjetaEvento (tarjeta con foto).
   * "compacta": fila horizontal chica (columna lateral en escritorio, «Para completar la salida»).
   */
  variante?: "grilla" | "compacta";
  sizes?: string;
  /** "blanco" para secciones con fondo crema-200 (Próximamente), donde el crema no se despegaría. Vale para las dos variantes. */
  fondo?: "crema" | "blanco";
};

/**
 * Espacio ENTRE_EVENTOS. Se distingue de un evento a simple vista: fondo crema oscuro con borde,
 * sin badge de fecha, el rótulo «Auspicia» y el logo del comercio.
 */
export function TarjetaAnuncio({
  anuncio: a,
  variante = "grilla",
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  fondo = "crema",
}: Props) {
  const colorFondo = fondo === "blanco" ? "bg-white" : "bg-crema-200 hover:bg-white";
  if (variante === "compacta") {
    return (
      <a
        href={urlAnuncio(a.id)}
        target="_blank"
        rel={REL_ANUNCIO}
        className={`group flex items-center gap-3.5 rounded-card border border-linea p-3.5 transition-colors hover:border-bosque/40 ${colorFondo}`}
      >
        <LogoComercio anuncio={a} className="size-12 text-sm" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <EtiquetaAuspicia rubro={a.rubro} className="text-terracota-700" />
          <span className="font-display leading-tight font-bold text-bosque">{a.comercio}</span>
          <span className="text-sm leading-snug text-tinta-suave">{a.texto}</span>
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-terracota-700 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </a>
    );
  }

  return (
    <a
      href={urlAnuncio(a.id)}
      target="_blank"
      rel={REL_ANUNCIO}
      className={`group flex h-full flex-col overflow-hidden rounded-card border border-linea ${colorFondo} transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
    >
      {a.imagenUrl && (
        <div className="relative aspect-16/10 overflow-hidden">
          <Imagen src={a.imagenUrl} alt="" sizes={sizes} />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <EtiquetaAuspicia rubro={a.rubro} className="text-terracota-700" />
        <div className="flex items-center gap-3.5">
          <LogoComercio anuncio={a} className={a.imagenUrl ? `-mt-12 size-16 text-lg ring-4 ${fondo === "blanco" ? "ring-white" : "ring-crema-200 group-hover:ring-white"}` : "size-16 text-lg"} />
          <p className="font-display text-xl leading-tight font-bold text-bosque">{a.comercio}</p>
        </div>
        <p className="text-tinta-suave">{a.texto}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-1 font-semibold text-terracota-700">
          Conocé más <ArrowUpRight className="size-4.5" aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}
