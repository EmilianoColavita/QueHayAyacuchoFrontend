"use client";

import { useEffect } from "react";

/**
 * Hace aparecer (fade + desplazamiento corto) los elementos con `data-revela` cuando
 * entran en pantalla. Los estilos están en globals.css.
 *
 * - Solo oculta los que todavía no se ven, así lo que ya está en pantalla no parpadea.
 * - Con movimiento reducido o sin IntersectionObserver no hace nada: todo queda visible.
 */
export function RevelarAlScroll() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          (entrada.target as HTMLElement).dataset.revela = "visible";
          observador.unobserve(entrada.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    const elementos = document.querySelectorAll<HTMLElement>("[data-revela]");
    for (const el of elementos) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) continue;
      el.dataset.revela = "oculto";
      observador.observe(el);
    }

    return () => {
      observador.disconnect();
      // Si el componente se desmonta (navegación), que nada quede oculto.
      for (const el of elementos) el.dataset.revela = "visible";
    };
  }, []);

  return null;
}
