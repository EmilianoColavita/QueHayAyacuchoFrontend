"use client";

import { useEffect } from "react";

/**
 * Marca la barra superior (#barra) con `data-solida` apenas se hace scroll. En el Home eso la pasa
 * del panel crema con ola (sobre el video) a la barra crema entera, así el texto del hero no pasa por
 * debajo de «Publicá tu evento». En las demás páginas la barra ya es entera y el atributo no cambia nada.
 */
export function BarraAlScroll() {
  useEffect(() => {
    const barra = document.getElementById("barra");
    if (!barra) return;
    const actualizar = () => barra.toggleAttribute("data-solida", window.scrollY > 24);
    actualizar();
    window.addEventListener("scroll", actualizar, { passive: true });
    window.addEventListener("resize", actualizar);
    return () => {
      window.removeEventListener("scroll", actualizar);
      window.removeEventListener("resize", actualizar);
    };
  }, []);

  return null;
}
