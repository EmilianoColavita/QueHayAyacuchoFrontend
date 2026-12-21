"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navegacion } from "@/lib/site";

/** true si `pathname` es la sección `href` o una página dentro de ella (/lugares/teatro-municipal). */
export function esSeccionActual(pathname: string | null, href: string): boolean {
  return pathname !== null && (pathname === href || pathname.startsWith(`${href}/`));
}

/** Links de la barra superior. La página actual lleva `aria-current` y un punto terracota debajo. */
export function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex items-center gap-0.5">
      {navegacion.map((item) => {
        const actual = esSeccionActual(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={actual ? "page" : undefined}
              className={`relative inline-flex min-h-10 items-center rounded-full px-3 font-semibold transition-colors hover:bg-crema-200 hover:text-bosque lg:px-3.5 lg:text-[1.05rem] ${
                actual
                  ? "text-bosque after:absolute after:bottom-0.5 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-terracota"
                  : "text-tinta"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Versión que marca la sección actual. Con Cache Components `usePathname` puede suspender
 * en rutas con params dinámicos: el Header la envuelve en <Suspense> con <NavLinks pathname={null} />.
 */
export function NavPrincipal() {
  return <NavLinks pathname={usePathname()} />;
}
