import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { EventoResumen } from "@/lib/api";
import { HeroVideo } from "./HeroVideo";
import { DestacadoPortada } from "./DestacadoPortada";

/** Foto de respaldo del hero (y lo único que se ve con movimiento reducido). */
const FOTO_HERO = "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2000&q=75";
/** Video de fondo: 1280×720 para escritorio y un recorte vertical liviano (480×720) para celular. */
const VIDEO_HERO = "/video/hero-ayacucho.mp4";
const VIDEO_HERO_MOVIL = "/video/hero-ayacucho-movil.mp4";

/** Entrada escalonada: cada bloque aparece un poco después que el anterior. */
const entra = "motion-safe:animate-entra";

type HeroProps = {
  /** "Martes 29 de diciembre" (hoy, en hora de Ayacucho). */
  hoy: string;
  /** Eventos de hoy. */
  cantidadHoy: number;
  /**
   * Celular: el próximo evento destacado va integrado en la parte baja de la portada, que pasa a
   * ocupar la pantalla entera (100svh). Sin destacado, la portada es solo el título centrado.
   */
  destacado?: EventoResumen | null;
};

/**
 * Hero (propuesta de la socia, pedido del owner): más bajo, con el video de la ciudad y, en el
 * CENTRO, «¿Qué hacemos hoy?» con la fecha de hoy y la cantidad de eventos. El buscador ya no va
 * acá: está en la lupa de la barra superior, que flota encima (por eso `data-hero-home` y el padding
 * de arriba). Al pie, la curva crema (`ola-hero`).
 *
 * Celular con destacado (referencia 7.png del owner): pantalla completa, el título arriba del
 * centro, el destacado integrado abajo y una flecha que invita a bajar (sin la curva crema).
 */
export function Hero({ hoy, cantidadHoy, destacado = null }: HeroProps) {
  const conDestacado = destacado !== null;
  return (
    <section
      aria-labelledby="hero-titulo"
      data-hero-home
      className={`ola-hero relative isolate z-10 flex h-[54svh] max-h-120 min-h-92 flex-col items-center justify-center overflow-hidden bg-bosque-900 pt-(--alto-barra) text-white md:h-[58vh] md:max-h-136 md:min-h-104 lg:h-[62vh] lg:max-h-148 lg:min-h-112 ${
        conDestacado ? "max-md:h-svh max-md:max-h-none max-md:min-h-[40rem] max-md:justify-end max-md:after:hidden" : ""
      }`}
    >
      {/* Capas: foto de respaldo < video < velo oscuro < texto. */}
      <Image
        src={FOTO_HERO}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-30 object-cover object-[30%_40%] md:object-[center_40%]"
      />
      <HeroVideo
        srcMovil={VIDEO_HERO_MOVIL}
        srcEscritorio={VIDEO_HERO}
        className="absolute inset-0 -z-20 size-full object-cover object-[30%_40%] md:object-[center_40%]"
      />
      <div aria-hidden="true" className="velo-hero absolute inset-0 -z-10" />

      <div
        className={`relative z-10 flex flex-col items-center px-5 pb-10 text-center lg:pb-14 ${conDestacado ? "max-md:flex-1 max-md:justify-center max-md:pb-0" : ""}`}
      >
        <p
          className={`${entra} mb-3 inline-flex items-center gap-2.5 text-[0.78rem] font-semibold tracking-[0.14em] text-crema uppercase [animation-delay:100ms] before:h-0.5 before:w-6 before:bg-terracota after:h-0.5 after:w-6 after:bg-terracota`}
        >
          Agenda cultural de Ayacucho
        </p>
        <h1
          id="hero-titulo"
          className={`${entra} font-display text-[clamp(2.6rem,11vw,5.25rem)] leading-[0.98] font-bold text-white [animation-delay:250ms] [text-shadow:0_2px_24px_rgb(28_27_25/0.45)]`}
        >
          ¿Qué hacemos <em className="font-semibold text-terracota">hoy</em>?
        </h1>
        {/* Con el destacado en la portada del celular, la fecha y la cantidad no entran: quedan desde tablet. */}
        <p
          className={`${entra} mt-3.5 text-[1.05rem] font-semibold text-crema [animation-delay:400ms] [text-shadow:0_1px_12px_rgb(28_27_25/0.5)] lg:text-xl ${conDestacado ? "max-md:hidden" : ""}`}
        >
          {hoy}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          <Link href={cantidadHoy > 0 ? "/agenda?cuando=hoy" : "/agenda"} className="underline decoration-terracota decoration-2 underline-offset-4 hover:text-white">
            {cantidadHoy === 0 ? "Mirá lo que se viene" : `${cantidadHoy} ${cantidadHoy === 1 ? "evento" : "eventos"}`}
          </Link>
        </p>
      </div>

      {destacado && (
        <>
          <DestacadoPortada evento={destacado} />
          <a
            href="#atajos"
            aria-label="Bajar para ver la agenda"
            className="absolute bottom-3 left-1/2 z-20 grid size-11 -translate-x-1/2 place-items-center rounded-full text-crema transition-colors hover:text-white motion-safe:animate-bounce md:hidden"
          >
            <ChevronDown className="size-8" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </>
      )}
    </section>
  );
}

const atajos = [
  { href: "/agenda?cuando=hoy", texto: "Hoy" },
  { href: "/agenda?cuando=finde", texto: "Este finde" },
  { href: "/agenda?cuando=mes", texto: "Este mes" },
  { href: "/agenda", texto: "Todo" },
] as const;

/** Atajos a la agenda debajo de la portada (en la propuesta de la socia, los filtros van ahí). */
export function AtajosPortada() {
  return (
    <nav id="atajos" aria-label="Atajos de la agenda" className="mx-auto mt-6 max-w-7xl scroll-mt-(--alto-barra) px-5 lg:mt-8 lg:px-8">
      <ul className="sin-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 py-1 sm:mx-0 sm:justify-center sm:gap-2 sm:overflow-visible sm:px-0">
        {atajos.map((a) => (
          <li key={a.href} className="shrink-0">
            <Link
              href={a.href}
              className="inline-flex min-h-11 items-center rounded-full border border-linea bg-white px-4 font-semibold whitespace-nowrap text-bosque sm:px-5 shadow-[0_1px_2px_rgb(28_27_25/0.05)] transition-colors hover:border-bosque hover:bg-bosque hover:text-crema"
            >
              {a.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
