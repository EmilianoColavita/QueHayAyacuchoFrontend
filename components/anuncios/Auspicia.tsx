import Image from "next/image";
import type { Anuncio } from "@/lib/api";

/** Rótulo «Auspicia» de todo anuncio: deja claro que es publicidad y no un evento de la agenda. */
export function EtiquetaAuspicia({ rubro, className = "" }: { rubro?: string; className?: string }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1.5 text-[0.72rem] font-bold tracking-[0.1em] uppercase ${className}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-terracota" />
      Auspicia
      {rubro && <span className="font-semibold tracking-[0.04em] whitespace-nowrap normal-case opacity-80">· {rubro}</span>}
    </span>
  );
}

/** Iniciales del comercio para cuando no hay logo («Parrilla El Fogón» → «PF»). */
function iniciales(nombre: string): string {
  const palabras = nombre.split(/\s+/).filter((p) => p.length > 2 || /^\p{Lu}/u.test(p));
  return (palabras.length > 1 ? palabras[0][0] + palabras[palabras.length - 1][0] : nombre.slice(0, 2)).toUpperCase();
}

type LogoProps = {
  anuncio: Pick<Anuncio, "comercio" | "logoUrl">;
  /** Clase de tamaño (el logo es cuadrado y redondo). */
  className?: string;
  /** "claro": monograma verde sobre crema; "oscuro": crema sobre verde. */
  variante?: "claro" | "oscuro";
};

/** Logo redondo del comercio, o un monograma con sus iniciales. Es decorativo: el nombre va al lado. */
export function LogoComercio({ anuncio, className = "size-14", variante = "claro" }: LogoProps) {
  if (anuncio.logoUrl) {
    return (
      <span className={`relative shrink-0 overflow-hidden rounded-full bg-white ring-1 ring-linea ${className}`}>
        <Image src={anuncio.logoUrl} alt="" fill sizes="96px" className="object-contain p-1.5" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`font-display grid shrink-0 place-items-center rounded-full text-[1.15em] font-bold ${
        variante === "oscuro" ? "bg-crema text-bosque" : "bg-bosque text-crema"
      } ${className}`}
    >
      {iniciales(anuncio.comercio)}
    </span>
  );
}
