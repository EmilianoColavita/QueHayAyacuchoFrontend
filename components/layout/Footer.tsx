import Link from "next/link";
import { cacheLife } from "next/cache";
import { Heart } from "lucide-react";
import { navegacion, site } from "@/lib/site";
import { InstagramIcon } from "@/components/ui/BrandIcons";
import { Logo } from "./Logo";
import { MarcaEmpresa } from "./MarcaEmpresa";

export async function Footer() {
  // Cacheado: el año (new Date) se calcula una vez y se reutiliza (requisito de Cache Components).
  "use cache";
  cacheLife("days");

  const links = [...navegacion, { href: "/publicar", label: "Sumá tu evento" },
    { href: "/anunciar", label: "Anunciá tu comercio" }, { href: site.contacto, label: "Contacto" }];

  return (
    <footer className="mt-auto bg-bosque grano text-crema">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-12 lg:px-8">
        <div>
          <Logo fondo="oscuro" className="text-[1.9rem] lg:text-[2.1rem]" />
          <p className="mt-3 max-w-xs text-sm text-crema/70">
            La agenda cultural de Ayacucho, provincia de Buenos Aires.
          </p>
        </div>

        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 md:justify-center">
            {links.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="font-medium text-crema/90 transition-colors hover:text-white hover:underline underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-6">
          <a
            href={site.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de Que hay Ayacucho"
            className="grid size-11 place-items-center rounded-full border border-crema/25 transition-colors hover:bg-crema/10"
          >
            <InstagramIcon className="size-5" />
          </a>
          <p className="flex items-center gap-1.5 text-sm">
            Hecho en Ayacucho
            <Heart className="size-4 fill-terracota text-terracota" aria-label="con amor" />
          </p>
        </div>
      </div>

      <div className="border-t border-crema/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p className="text-xs text-crema/60">
            © {new Date().getFullYear()} {site.nombre}
          </p>
          {/* Lugar para el logo de Sintelnet: <MarcaEmpresa logo={...} /> cuando lo tengamos. */}
          <MarcaEmpresa />
        </div>
      </div>
    </footer>
  );
}
