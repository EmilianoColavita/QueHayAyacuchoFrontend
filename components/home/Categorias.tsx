import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Drama, Music, Sparkles, Store, Trophy, Utensils, type LucideIcon } from "lucide-react";
import type { Categoria } from "@/lib/api";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

/** `icono` viene del backend como nombre de lucide. Si llega uno desconocido, va un genérico. */
const iconos: Record<string, LucideIcon> = {
  music: Music,
  drama: Drama,
  store: Store,
  trophy: Trophy,
  sparkles: Sparkles,
  utensils: Utensils,
};

/**
 * Fotos locales (public/img/categorias/<slug>.webp, 640×800, Unsplash; créditos en el README).
 * Una categoría nueva sin foto todavía se muestra igual, con el fondo de su color.
 */
const conFoto = new Set(["musica", "teatro", "ferias", "deportes", "gastronomia", "otros"]);

function textoCantidad(n: number): string {
  if (n === 0) return "Pronto, más planes";
  return n === 1 ? "1 próximo evento" : `${n} próximos eventos`;
}

export type CategoriaConCantidad = Categoria & { cantidadProximos: number };

/**
 * Categorías como tarjetas con foto (maqueta v3, que retoma las de la v2): ícono, nombre y cantidad de
 * próximos eventos, con un borde blanco de «papel» y sombra marcada sobre el fondo con grano. Arrancan
 * pegadas a la ola crema del hero. Carrusel con scroll snap en celular y tablet; columnas en escritorio.
 * Zoom y velo de color al pasar el mouse o con foco; entrada escalonada al hacer scroll.
 * Con `prefers-reduced-motion` no hay animaciones.
 */
export function Categorias({ categorias }: { categorias: CategoriaConCantidad[] }) {
  if (categorias.length === 0) return null;

  return (
    <section aria-labelledby="categorias-titulo" className="pt-4 pb-4 lg:pt-6" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <TituloSeccion id="categorias-titulo">
          Explorá por <em>categoría</em>
        </TituloSeccion>

        <ul
          data-escalonado
          className="sin-scrollbar -mx-5 grid snap-x snap-mandatory scroll-px-5 auto-cols-[46%] grid-flow-col gap-3 overflow-x-auto px-5 pt-1 pb-5 sm:auto-cols-[30%] sm:gap-4 lg:mx-0 lg:snap-none lg:grid-flow-row lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {categorias.map((c, i) => {
            const Icono = (c.icono && iconos[c.icono]) || Sparkles;
            const terracota = i % 2 === 1;
            return (
              <li key={c.slug} className="min-w-0 snap-start" style={{ "--i": i } as CSSProperties}>
                <Link
                  href={`/agenda?categoria=${encodeURIComponent(c.slug)}`}
                  className={`group relative isolate flex aspect-4/5 flex-col justify-end overflow-hidden rounded-card border-4 border-white text-white shadow-[0_2px_4px_rgb(28_27_25/0.06),0_14px_30px_-14px_rgb(28_27_25/0.45)] transition duration-350 ease-[cubic-bezier(.2,.7,.2,1)] hover:-translate-y-1 hover:shadow-card-hover focus-visible:-translate-y-1 focus-visible:shadow-card-hover focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0 lg:aspect-3/4 ${
                    terracota ? "bg-terracota-600" : "bg-bosque"
                  }`}
                >
                  {conFoto.has(c.slug) && (
                    <Image
                      src={`/img/categorias/${c.slug}.webp`}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 30vw, 46vw"
                      className="-z-20 object-cover transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-108 group-focus-visible:scale-108 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
                    />
                  )}
                  {/* Degradé para que el texto blanco tenga contraste AA sobre cualquier foto. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-linear-to-b from-transparent from-30% via-tinta/40 via-55% to-tinta/88"
                  />
                  {/* Velo del color de la tarjeta que sube al pasar el mouse o con foco. */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 -z-10 bg-linear-to-b from-transparent from-20% opacity-0 transition-opacity duration-350 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none ${
                      terracota ? "to-[color-mix(in_srgb,var(--color-terracota-600)_30%,var(--color-tinta)_70%)]" : "to-bosque-900/92"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute top-3 left-3 grid size-10 place-items-center lg:size-11.5 rounded-full shadow-[0_6px_14px_-6px_rgb(28_27_25/0.7)] transition-transform duration-350 group-hover:-rotate-8 group-hover:scale-108 group-focus-visible:-rotate-8 group-focus-visible:scale-108 motion-reduce:transition-none motion-reduce:group-hover:transform-none motion-reduce:group-focus-visible:transform-none ${
                      terracota ? "bg-terracota-700 text-white" : "bg-bosque text-crema"
                    }`}
                  >
                    <Icono className="size-5" strokeWidth={2} />
                  </span>
                  <span className="flex flex-col gap-0.5 p-3.5 lg:p-4.5">
                    <span className="font-display text-[1.2rem] leading-[1.05] font-bold [overflow-wrap:anywhere] hyphens-auto [text-shadow:0_1px_12px_rgb(28_27_25/0.5)] sm:text-[1.35rem] lg:text-[clamp(1.1rem,1.5vw,1.45rem)]">
                      {c.nombre}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[0.82rem] font-medium text-crema">
                      {textoCantidad(c.cantidadProximos)}
                      <ArrowRight
                        className="size-3.75 text-terracota transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-focus-visible:translate-x-0"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
