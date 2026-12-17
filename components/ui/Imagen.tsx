import Image from "next/image";
import { ImageIcon } from "lucide-react";

type ImagenProps = {
  /** URL absoluta o `null` (el backend todavía no manda imágenes → placeholder). */
  src: string | null;
  alt: string;
  /** Atributo `sizes` de next/image (la imagen siempre llena su contenedor). */
  sizes: string;
  className?: string;
  /** "oscuro": placeholder verde, para cuando va texto blanco encima (degradés). */
  variante?: "claro" | "oscuro";
};

/**
 * Imagen que llena su contenedor (que tiene que ser `relative` y tener alto, p. ej. con
 * `aspect-*`) con `object-cover`. Si no hay URL, muestra un placeholder punteado.
 */
export function Imagen({ src, alt, sizes, className = "", variante = "claro" }: ImagenProps) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={`Sin imagen: ${alt}`}
        className={`absolute inset-0 grid bg-size-[14px_14px] ${variante === "oscuro" ? "items-start justify-items-end p-5 bg-bosque bg-[radial-gradient(color-mix(in_srgb,var(--color-crema)_14%,transparent)_1px,transparent_1px)] text-crema" : "bg-crema-200 bg-[radial-gradient(var(--color-linea)_1px,transparent_1px)] text-bosque place-items-center"} ${className}`}
      >
        <ImageIcon className="size-10 opacity-55" aria-hidden="true" />
      </div>
    );
  }

  return <Image src={src} alt={alt} fill sizes={sizes} className={`object-cover ${className}`} />;
}
