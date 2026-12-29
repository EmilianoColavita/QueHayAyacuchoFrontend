import Link from "next/link";

type LogoProps = {
  /**
   * "claro": para fondos claros (barra crema): «Qué hay» en verde y el cartel verde con letras crema.
   * "oscuro": para fondos verdes (footer): «Qué hay» en crema y el cartel crema con letras verdes.
   */
  fondo?: "claro" | "oscuro";
  /** Tamaño: el logo se mide en `em`, así que alcanza con una clase de texto (p. ej. `text-[1.6rem]`). */
  className?: string;
};

/**
 * Logo (propuesta de la socia, con nuestra paleta): «Qué hay» arriba con un destello terracota y
 * «AYACUCHO» en un cartel rectangular apenas inclinado. Es HTML/CSS + un SVG chico (nada raster):
 * se ve nítido en cualquier tamaño y usa Outfit, la letra de la interfaz. El lector de pantalla lee
 * «Qué hay Ayacucho» (el link lleva al Home).
 */
export function Logo({ fondo = "claro", className = "text-[1.55rem] lg:text-[1.8rem]" }: LogoProps) {
  const oscuro = fondo === "oscuro";

  return (
    <Link
      href="/"
      aria-label="Qué hay Ayacucho, inicio"
      className={`group inline-flex shrink-0 flex-col items-start rounded-lg leading-none font-extrabold select-none focus-visible:outline-3 focus-visible:outline-offset-4 ${className}`}
    >
      <span aria-hidden="true" className={`relative ml-[0.12em] text-[0.62em] tracking-[-0.02em] ${oscuro ? "text-crema" : "text-bosque"}`}>
        Qué hay
        <Destello className="absolute -top-[0.42em] -right-[0.95em] w-[0.8em] text-terracota" />
      </span>
      <span
        aria-hidden="true"
        className={`mt-[0.1em] -rotate-2 rounded-[0.2em] px-[0.32em] pt-[0.1em] pb-[0.12em] text-[1em] tracking-[0.01em] shadow-[0_0.12em_0_rgb(28_27_25/0.18)] transition-transform duration-300 group-hover:-rotate-[3.5deg] motion-reduce:transition-none motion-reduce:group-hover:-rotate-2 ${
          oscuro ? "bg-crema text-bosque" : "bg-bosque text-crema"
        }`}
      >
        AYACUCHO
      </span>
    </Link>
  );
}

/** Destello de tres trazos, como un «¡!» de entusiasmo arriba de «hay». */
function Destello({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M3.5 12.5 1.8 7.2" />
      <path d="M7.6 11.4 9 3" />
      <path d="M11.2 12.6 14.4 8.4" />
    </svg>
  );
}
