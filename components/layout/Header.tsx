import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { BarraAlScroll } from "./BarraAlScroll";
import { Logo } from "./Logo";
import { MenuMobile } from "./MenuMobile";
import { NavLinks, NavPrincipal } from "./NavPrincipal";

/**
 * Barra superior (maqueta v3): logo (cartel) con Agenda y Lugares pegados a la izquierda, sin lupa
 * (la búsqueda vive en el hero del Home y en la agenda); a la derecha sólo «Publicá tu evento»
 * (en el celular, el menú). En el Home flota sobre el video como un panel crema con ola: los
 * estilos están en `.barra` de app/globals.css.
 */
export function Header() {
  return (
    <header id="barra" className="barra">
      <div className="mx-auto flex h-(--alto-barra) max-w-7xl items-center gap-3 px-5 lg:px-8">
        <Logo preload />

        <nav aria-label="Principal" className="hidden md:ml-1 md:flex lg:ml-2">
          <Suspense fallback={<NavLinks pathname={null} />}>
            <NavPrincipal />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/publicar"
            data-boton-publicar
            className="hidden h-11 items-center gap-1.5 rounded-full bg-terracota-700 pr-5 pl-4 font-semibold text-white shadow-[0_6px_16px_-8px_var(--color-terracota-700)] transition-colors hover:bg-terracota-800 focus-visible:outline-3 md:inline-flex"
          >
            <Plus className="size-4.5" strokeWidth={2.5} aria-hidden="true" />
            Publicá tu evento
          </Link>

          <MenuMobile />
        </div>
      </div>
      <BarraAlScroll />
    </header>
  );
}
