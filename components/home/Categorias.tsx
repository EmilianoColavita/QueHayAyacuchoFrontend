import Link from "next/link";
import { Baby, Drama, Music, Sparkles, Store, Trophy, Utensils, type LucideIcon } from "lucide-react";
import type { Categoria } from "@/lib/api";

/** `icono` viene del backend como nombre de lucide. Si llega uno desconocido, va un genérico. */
const iconos: Record<string, LucideIcon> = {
  music: Music,
  drama: Drama,
  store: Store,
  trophy: Trophy,
  baby: Baby,
  utensils: Utensils,
};

export function Categorias({ categorias }: { categorias: Categoria[] }) {
  if (categorias.length === 0) return null;

  return (
    <section aria-labelledby="categorias-titulo" className="pt-8 pb-4 lg:pt-12" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 id="categorias-titulo" className="sr-only">
          Categorías
        </h2>
        <ul className="grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-6">
          {categorias.map((c, i) => {
            const Icono = (c.icono && iconos[c.icono]) || Sparkles;
            const color = i % 2 ? "bg-terracota text-white" : "bg-bosque text-crema";
            return (
              <li key={c.slug}>
                <Link
                  href={`/agenda?categoria=${encodeURIComponent(c.slug)}`}
                  className="group flex flex-col items-center gap-2 rounded-2xl p-1 text-center"
                >
                  <span
                    className={`grid size-17 place-items-center rounded-full shadow-card transition duration-300 group-hover:-translate-y-0.75 group-hover:-rotate-4 group-hover:shadow-card-hover motion-reduce:transition-none motion-reduce:group-hover:transform-none sm:size-20 lg:size-23 ${color}`}
                  >
                    <Icono className="size-7.5 sm:size-9" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="text-[0.95rem] font-semibold text-bosque lg:text-[1.05rem]">{c.nombre}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
