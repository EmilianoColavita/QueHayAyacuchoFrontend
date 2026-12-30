import type { ReactNode } from "react";
import { site } from "@/lib/site";

type Props = {
  /**
   * Logo de la empresa (por ejemplo un <Image> o un SVG). Todavía no lo tenemos: sin logo se
   * muestra el nombre en texto. Cuando llegue, alcanza con pasarlo acá (o en el Footer).
   */
  logo?: ReactNode;
  className?: string;
};

/** «Un proyecto de Sintelnet»: la empresa dueña del sitio, en el pie de página. */
export function MarcaEmpresa({ logo, className = "" }: Props) {
  const { nombre, url } = site.empresa;
  const marca = logo ?? <span className="font-display text-[1.05rem] font-bold tracking-tight text-crema">{nombre}</span>;

  return (
    <p className={`flex items-center gap-2 text-sm text-crema/75 ${className}`}>
      Un proyecto de
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={nombre} className="inline-flex items-center rounded hover:opacity-85">
          {marca}
        </a>
      ) : (
        <span className="inline-flex items-center" aria-label={logo ? nombre : undefined}>
          {marca}
        </span>
      )}
    </p>
  );
}
