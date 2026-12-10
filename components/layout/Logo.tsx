import Link from "next/link";

type LogoProps = {
  /** "oscuro" = texto verde (sobre crema); "claro" = texto crema (sobre verde). */
  variante?: "oscuro" | "claro";
  className?: string;
};

/** Wordmark "Que hay / Ayacucho" con un destello naranja. */
export function Logo({ variante = "oscuro", className = "" }: LogoProps) {
  const color = variante === "oscuro" ? "text-bosque" : "text-crema";

  return (
    <Link
      href="/"
      aria-label="Que hay Ayacucho — inicio"
      className={`group inline-flex items-start gap-1 ${color} ${className}`}
    >
      <span className="font-display text-[1.45rem] leading-[0.92] font-bold sm:text-[1.65rem]">
        <span className="block">Que hay</span>
        <span className="block">Ayacucho</span>
      </span>
      <Destello className="mt-0.5 size-5 shrink-0 text-terracota transition-transform duration-300 group-hover:rotate-12 sm:size-6" />
    </Link>
  );
}

function Destello({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
        <path d="M5 12.5 3.5 6" />
        <path d="M9.5 10.5 12 3.5" />
        <path d="M12.5 14 19 10" />
        <path d="M13 18.5 20 18" />
      </g>
    </svg>
  );
}
