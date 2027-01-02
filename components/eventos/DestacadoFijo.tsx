"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MapPin, Star } from "lucide-react";

type Props = {
  slug: string;
  titulo: string;
  /** "Hoy · 21:30 h", "Sáb 2 de enero · 21:00 h"… */
  cuando: string;
  lugar: string;
  /** id de la tarjeta completa del destacado: la franja aparece cuando esa tarjeta sale de la pantalla. */
  idObjetivo: string;
  /** Debajo de qué queda fija: la barra superior, o la barra más los filtros (agenda). */
  debajoDe?: "barra" | "filtros";
};

/**
 * Celular: mientras se baja por la sección de eventos, el destacado queda fijo arriba como una
 * franja compacta (título, cuándo, lugar y «Destacado») y los demás eventos pasan por debajo,
 * como en la maqueta de la socia. Es `sticky` dentro de su sección: al terminar la sección se
 * suelta sola, y queda debajo de la barra superior (y de los filtros de la agenda), sin taparlas.
 *
 * El contenedor mide 0 de alto para no correr el contenido; la franja aparece recién cuando la
 * tarjeta completa del destacado ya pasó (así no se ve dos veces) y se esconde justo antes de que
 * termine la sección. Desde escritorio no se usa.
 */
export function DestacadoFijo({ slug, titulo, cuando, lugar, idObjetivo, debajoDe = "barra" }: Props) {
  const contenedor = useRef<HTMLDivElement>(null);
  const franja = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cuadro = 0;
    const medir = () => {
      cuadro = 0;
      const c = contenedor.current;
      const objetivo = document.getElementById(idObjetivo);
      const seccion = c?.parentElement;
      if (!c || !objetivo || !seccion || getComputedStyle(c).display === "none") return setVisible(false);
      const tope = parseFloat(getComputedStyle(c).top) || 0;
      const alto = franja.current?.offsetHeight ?? 0;
      setVisible(objetivo.getBoundingClientRect().bottom < tope + 8 && seccion.getBoundingClientRect().bottom > tope + alto + 24);
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(medir);
    };
    pedir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (cuadro) cancelAnimationFrame(cuadro);
    };
  }, [idObjetivo]);

  return (
    <div
      ref={contenedor}
      className={`sticky z-20 h-0 lg:hidden ${debajoDe === "filtros" ? "top-[calc(var(--alto-barra)+var(--alto-filtros)+0.5rem)]" : "top-[calc(var(--alto-barra)+0.5rem)]"}`}
    >
      <Link
        ref={franja}
        href={`/eventos/${encodeURIComponent(slug)}`}
        aria-hidden={!visible}
        tabIndex={visible ? undefined : -1}
        className={`flex items-center gap-3 rounded-2xl bg-bosque px-4 py-2.5 text-crema shadow-card-hover ring-2 ring-terracota-700 transition duration-200 motion-reduce:transition-none ${
          visible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <span className="min-w-0 flex-1">
          <span className="font-display block truncate text-[1.05rem] leading-tight font-bold">{titulo}</span>
          <span className="mt-0.5 flex items-center gap-1 truncate text-[0.8rem] text-crema/85">
            {cuando} ·
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{lugar}</span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-terracota-700 px-2.5 py-1 text-xs font-semibold text-white">
          <Star className="size-3 fill-current" aria-hidden="true" />
          Destacado
        </span>
      </Link>
    </div>
  );
}
