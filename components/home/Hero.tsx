import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { HeroVideo } from "./HeroVideo";

/** Foto de respaldo del hero (y lo único que se ve con movimiento reducido). */
const FOTO_HERO = "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2000&q=75";
/** Video de fondo: 1280×720 para escritorio y un recorte vertical liviano (480×720) para celular. */
const VIDEO_HERO = "/video/hero-ayacucho.mp4";
const VIDEO_HERO_MOVIL = "/video/hero-ayacucho-movil.mp4";

const atajos = [
  { href: "/agenda?cuando=hoy", texto: "Hoy" },
  { href: "/agenda?cuando=finde", texto: "Este finde" },
  { href: "/agenda?cuando=mes", texto: "Este mes" },
  { href: "/agenda?gratis=true", texto: "Gratis" },
] as const;

/** Entrada escalonada: cada bloque aparece un poco después que el anterior. */
const entra = "motion-safe:animate-entra";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-titulo"
      className="relative isolate flex h-[calc(88svh-4rem)] max-h-184 min-h-136 items-end overflow-hidden bg-bosque-900 text-white md:h-[calc(88svh-5rem)] lg:h-[70vh] lg:max-h-208 lg:min-h-144 lg:items-center"
    >
      {/* Capas: foto de respaldo < video < velo oscuro < texto. */}
      <Image
        src={FOTO_HERO}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-30 object-cover object-[center_40%]"
      />
      <HeroVideo srcMovil={VIDEO_HERO_MOVIL} srcEscritorio={VIDEO_HERO} className="absolute inset-0 -z-20 size-full object-cover object-[center_40%]" />
      {/* Velo: parejo arriba, más oscuro abajo (donde está el texto) y hacia la izquierda. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-tinta/45 via-tinta/30 via-35% to-tinta/88" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-bosque-900/60 to-bosque-900/15 to-75%" />

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 pt-8 pb-9 lg:gap-6 lg:px-8 lg:py-16">
        <p
          className={`${entra} inline-flex items-center gap-2.5 text-[0.8rem] font-semibold tracking-[0.14em] text-crema uppercase [animation-delay:100ms] before:h-0.5 before:w-7 before:bg-terracota`}
        >
          Agenda cultural de Ayacucho
        </p>
        <h1
          id="hero-titulo"
          className={`${entra} font-display max-w-[12ch] text-[clamp(2.6rem,11vw,5.5rem)] leading-[0.98] font-bold text-white [animation-delay:250ms] [text-shadow:0_2px_24px_rgb(28_27_25/0.4)]`}
        >
          ¿Qué hacemos en <em className="font-semibold text-terracota">Ayacucho</em>?
        </h1>

        <Form
          action="/agenda"
          role="search"
          className={`${entra} relative flex w-full max-w-xl items-center rounded-full bg-white py-1.5 pr-1.5 text-tinta shadow-[0_12px_32px_-12px_rgb(28_27_25/0.6)] [animation-delay:450ms] focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-terracota`}
        >
          <label htmlFor="buscar-q" className="sr-only">
            Buscar eventos o lugares
          </label>
          <Search className="ml-4 size-5 shrink-0 text-bosque" aria-hidden="true" />
          <input
            id="buscar-q"
            name="q"
            type="search"
            placeholder="Buscar eventos, lugares…"
            autoComplete="off"
            className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base placeholder:text-tinta-suave focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Buscar"
            className="inline-flex min-h-12 w-12 shrink-0 items-center justify-center gap-2 rounded-full bg-terracota font-semibold text-white transition-colors hover:bg-terracota-600 sm:w-auto sm:px-5"
          >
            <ArrowRight className="size-5 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">Buscar</span>
          </button>
        </Form>

        <nav aria-label="Atajos de la agenda" className={`${entra} [animation-delay:600ms]`}>
          <ul className="sin-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {atajos.map((a, i) => (
              <li key={a.href} className="shrink-0">
                <Link
                  href={a.href}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 font-semibold whitespace-nowrap transition-colors ${
                    i === 0
                      ? "bg-bosque text-crema hover:bg-bosque-900"
                      : "bg-white/92 text-bosque hover:bg-bosque hover:text-crema"
                  }`}
                >
                  {a.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
