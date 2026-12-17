import { Suspense } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Logo } from "./Logo";
import { MenuMobile } from "./MenuMobile";
import { NavLinks, NavPrincipal } from "./NavPrincipal";

/**
 * Barra superior (maqueta v2): Agenda y Lugares pegados al logo, con un separador fino;
 * la lupa y «Publicá tu evento» agrupados a la derecha. En mobile, lupa + hamburguesa.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-linea/70 bg-crema/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 md:h-20 lg:px-8">
        <Logo className="shrink-0" />

        <nav
          aria-label="Principal"
          className="hidden h-9 items-center border-l border-linea pl-4 md:ml-2 md:flex lg:ml-4 lg:pl-5"
        >
          <Suspense fallback={<NavLinks pathname={null} />}>
            <NavPrincipal />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/agenda#buscar"
            aria-label="Buscar eventos"
            className="grid size-11 place-items-center rounded-full border border-linea text-bosque transition-colors hover:border-bosque hover:bg-white"
          >
            <Search className="size-5" strokeWidth={2.25} aria-hidden="true" />
          </Link>

          <Link
            href="/publicar"
            className="hidden h-11 items-center gap-1.5 rounded-full bg-terracota-700 pr-5 pl-4 font-semibold text-white shadow-[0_6px_16px_-8px_var(--color-terracota-700)] transition-colors hover:bg-terracota-800 md:inline-flex"
          >
            <Plus className="size-4.5" strokeWidth={2.5} aria-hidden="true" />
            Publicá tu evento
          </Link>

          <MenuMobile />
        </div>
      </div>
    </header>
  );
}
