import Link from "next/link";
import { Search } from "lucide-react";
import { navegacion } from "@/lib/site";
import { Logo } from "./Logo";
import { MenuMobile } from "./MenuMobile";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-linea/70 bg-crema/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:h-20 lg:px-8">
        <Logo />

        <div className="flex items-center gap-1 md:gap-2">
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-1 lg:gap-3">
              {navegacion.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-full px-4 py-2 font-medium text-tinta transition-colors hover:bg-crema-200 hover:text-bosque"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link
            href="/publicar"
            className="ml-2 hidden h-11 items-center rounded-full bg-terracota px-5 font-semibold text-white shadow-sm transition-colors hover:bg-terracota-600 md:inline-flex"
          >
            Publicá tu evento
          </Link>

          <Link
            href="/agenda#buscar"
            aria-label="Buscar eventos"
            className="grid size-11 place-items-center rounded-full text-bosque transition-colors hover:bg-crema-200"
          >
            <Search className="size-[22px]" strokeWidth={2.25} />
          </Link>

          <MenuMobile />
        </div>
      </div>
    </header>
  );
}
