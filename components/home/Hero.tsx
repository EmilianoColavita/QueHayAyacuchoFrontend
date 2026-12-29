import Image from "next/image";
import Link from "next/link";
import type { EntradaBusqueda } from "@/lib/busqueda";
import { BuscadorPredictivo } from "./BuscadorPredictivo";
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
] as const; // «Gratis» salió del hero en la maqueta v2: el filtro sigue en la agenda.

/** Entrada escalonada: cada bloque aparece un poco después que el anterior. */
const entra = "motion-safe:animate-entra";

/**
 * Hero (maqueta v3): título, buscador predictivo y atajos en un bloque angosto a la DERECHA, así la
 * catedral (a la izquierda del video) queda limpia. En el celular el bloque queda abajo y el video se
 * recorta hacia la izquierda para que se vea la catedral. La barra superior flota encima (por eso el
 * `data-hero-home` y el padding de arriba) y al pie hay una ola crema (`ola-hero`).
 */
type HeroProps = {
  indice: EntradaBusqueda[];
  /**
   * En el celular el hero va debajo del evento destacado (<DestacadoMovil />): ahí es más bajo y
   * no necesita lugar para la barra, que flota sobre el destacado. Desde tablet no cambia nada.
   */
  debajoDelDestacado?: boolean;
};

export function Hero({ indice, debajoDelDestacado = false }: HeroProps) {
  const alto = debajoDelDestacado
    ? "h-auto min-h-120 pt-10 md:h-[88svh] md:max-h-200 md:min-h-144 md:pt-(--alto-barra)"
    : "h-[88svh] max-h-200 min-h-144 pt-(--alto-barra)";
  return (
    <section
      aria-labelledby="hero-titulo"
      data-hero-home
      // overflow-x-clip (y no hidden): el panel de sugerencias tiene que poder salir por abajo del hero.
      // z-10: ese panel queda por encima de la sección siguiente.
      className={`ola-hero relative isolate z-10 flex ${alto} items-end overflow-x-clip bg-bosque-900 text-white md:items-center lg:h-[76vh] lg:max-h-224 lg:min-h-152`}
    >
      {/* Capas: foto de respaldo < video < velo oscuro < texto. */}
      <Image
        src={FOTO_HERO}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-30 object-cover object-[18%_40%] md:object-[center_40%]"
      />
      <HeroVideo srcMovil={VIDEO_HERO_MOVIL} srcEscritorio={VIDEO_HERO} className="absolute inset-0 -z-20 size-full object-cover object-[18%_40%] md:object-[center_40%]" />
      {/* Velo: oscurece sólo donde está el texto (abajo en el celular, a la derecha desde tablet). */}
      <div aria-hidden="true" className="velo-hero absolute inset-0 -z-10" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 pt-8 pb-14 md:pt-12 md:pb-16 md:*:ml-auto md:*:w-full md:*:max-w-120 lg:gap-5 lg:px-8 lg:pt-16 lg:pb-20 lg:*:max-w-128">
        <p
          className={`${entra} inline-flex items-center gap-2.5 text-[0.8rem] font-semibold tracking-[0.14em] text-crema uppercase [animation-delay:100ms] before:h-0.5 before:w-7 before:bg-terracota`}
        >
          Agenda cultural de Ayacucho
        </p>
        <h1
          id="hero-titulo"
          className={`${entra} font-display text-[clamp(2.4rem,10vw,4.5rem)] leading-[0.98] font-bold text-white [animation-delay:250ms] [text-shadow:0_2px_24px_rgb(28_27_25/0.4)]`}
        >
          ¿Qué hacemos en <em className="font-semibold text-terracota">Ayacucho</em>?
        </h1>

        <BuscadorPredictivo indice={indice} className={`${entra} [animation-delay:450ms]`} />

        <nav aria-label="Atajos de la agenda" className={`${entra} [animation-delay:600ms]`}>
          <ul className="sin-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {atajos.map((a) => (
              <li key={a.href} className="shrink-0">
                {/* Chips «de vidrio»: texto blanco sobre verde oscuro translúcido (AA sobre el velo). */}
                <Link
                  href={a.href}
                  className="inline-flex min-h-10 items-center rounded-full border border-white/55 bg-bosque-900/55 px-4 font-semibold whitespace-nowrap text-white backdrop-blur-md transition-colors hover:border-white hover:bg-white hover:text-bosque"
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
