import type { LugarResumen } from "@/lib/api";
import { TarjetaLugar } from "@/components/lugares/TarjetaLugar";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

/** Los lugares con más próximos eventos (4). */
export function LugaresHome({ lugares }: { lugares: LugarResumen[] }) {
  if (lugares.length === 0) return null;

  return (
    <section aria-labelledby="lugares-titulo" className="py-10 lg:py-14" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <TituloSeccion id="lugares-titulo" verMas={{ href: "/lugares" }}>
          Lugares
        </TituloSeccion>
        <ul className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-5">
          {lugares.map((l) => (
            <li key={l.id}>
              <TarjetaLugar lugar={l} sizes="(min-width: 1024px) 25vw, 50vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
