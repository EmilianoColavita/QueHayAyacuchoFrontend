import Link from "next/link";

type LogoProps = {
  /**
   * "claro": para fondos claros (barra crema): bloque verde bosque con «Qué hay» en crema.
   * "oscuro": para fondos verdes (footer): bloque crema con «Qué hay» en verde.
   * La pastilla «AYACUCHO» va siempre en terracota con letras blancas.
   */
  fondo?: "claro" | "oscuro";
  /** Tamaño: el logo se mide en `em`, así que alcanza con una clase de texto (p. ej. `text-[1.7rem]`). */
  className?: string;
};

/**
 * Logo de la maqueta actualizada de la socia, con nuestra paleta. Marca «QUE HAY - ayacucho»:
 * «Qué hay» es protagonista, en un bloque redondeado apenas inclinado, y «AYACUCHO» va más chico
 * en una pastilla que se monta sobre la esquina inferior derecha del bloque (en la maqueta: bloque
 * verde y pastilla lima; acá, bosque/crema y terracota). Es HTML/CSS, nada raster: se ve nítido
 * en cualquier tamaño y usa Outfit, la letra de la interfaz. El lector de pantalla lee
 * «Qué hay Ayacucho» (el link lleva al Home).
 */
export function Logo({ fondo = "claro", className = "text-[1.6rem] lg:text-[1.95rem]" }: LogoProps) {
  const oscuro = fondo === "oscuro";

  return (
    <Link
      href="/"
      aria-label="Qué hay Ayacucho, inicio"
      className={`group relative inline-flex shrink-0 pr-[0.3em] pb-[0.42em] leading-none select-none focus-visible:outline-3 focus-visible:outline-offset-4 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`block -rotate-3 rounded-[0.3em] px-[0.36em] pt-[0.13em] pb-[0.22em] font-extrabold tracking-[-0.04em] whitespace-nowrap shadow-[0_0.1em_0_rgb(28_27_25/0.16)] transition-transform duration-300 group-hover:-rotate-[4.5deg] motion-reduce:transition-none motion-reduce:group-hover:-rotate-3 ${
          oscuro ? "bg-crema text-bosque" : "bg-bosque text-crema"
        }`}
      >
        Qué hay
      </span>
      <span
        aria-hidden="true"
        className={`absolute right-0 bottom-[0.06em] -rotate-3 rounded-full bg-terracota-700 px-[0.95em] pt-[0.36em] pb-[0.32em] text-[0.37em] font-bold tracking-[0.16em] text-white uppercase shadow-[0_0.12em_0_rgb(28_27_25/0.18)] ${
          oscuro ? "ring-[0.18em] ring-bosque" : "ring-[0.18em] ring-crema"
        }`}
      >
        Ayacucho
      </span>
    </Link>
  );
}
