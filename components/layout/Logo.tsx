import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  /** "oscuro" = logo original, para la barra crema; "claro" = «Que hay» en crema y sierras aclaradas, para el footer verde. */
  variante?: "oscuro" | "claro";
  /** Clases del <img> (alto); el ancho sale de la proporción del cartel (2,2:1). */
  imgClassName?: string;
  className?: string;
  /** Precarga: sólo en la barra, que se ve en la primera pantalla. */
  preload?: boolean;
};

/**
 * Logo (maqueta v3, #24): el cartel antiguo «AYACUCHO» con «Que hay» y las sierras, en imagen con
 * fondo transparente. Dos versiones según el fondo: `public/img/logo/logo-fondo-{claro,oscuro}.webp` (640×291).
 */
export function Logo({ variante = "oscuro", imgClassName = "h-13.5 lg:h-17.5", className = "", preload = false }: LogoProps) {
  const archivo = variante === "oscuro" ? "logo-fondo-claro" : "logo-fondo-oscuro";

  return (
    <Link
      href="/"
      className={`group inline-flex shrink-0 items-center rounded-lg focus-visible:outline-3 focus-visible:outline-offset-3 ${className}`}
    >
      <Image
        src={`/img/logo/${archivo}.webp`}
        alt="Que hay Ayacucho"
        width={640}
        height={291}
        sizes="(min-width: 1024px) 160px, 120px"
        preload={preload}
        className={`block w-auto transition-transform duration-300 group-hover:-rotate-[1.5deg] motion-reduce:transition-none motion-reduce:group-hover:rotate-0 ${imgClassName}`}
      />
    </Link>
  );
}
