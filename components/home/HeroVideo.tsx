"use client";

import { useEffect, useRef, useState } from "react";

type Conexion = { saveData?: boolean };

/**
 * Hasta acá se usa la versión para celular (recorte vertical 480×720 del centro, ~2 MB).
 * Más ancho, la de escritorio (1280×720, ~7 MB). Coincide con el breakpoint `sm` de Tailwind.
 */
const CONSULTA_MOVIL = "(max-width: 639px)";

type HeroVideoProps = {
  /** Versión liviana para pantallas angostas (celular en vertical). */
  srcMovil: string;
  /** Versión completa para tablet y escritorio. */
  srcEscritorio: string;
  className?: string;
};

/**
 * Video de fondo del hero, en loop y sin sonido. Es decorativo: la foto del hero queda
 * debajo como respaldo, así que si el video no carga no se rompe nada.
 *
 * - No se descarga ni se reproduce con `prefers-reduced-motion: reduce` ni con
 *   "Ahorro de datos" activado: en esos casos queda la foto fija.
 * - Aparece con un fundido recién cuando tiene el primer cuadro (sin flash negro).
 * - El HTML del servidor no trae `src`: la fuente se elige en el navegador según el ancho
 *   de pantalla, así se descarga un solo archivo. Se elige una vez por carga de página
 *   (si después se agranda la ventana, sigue el mismo video para no bajar los dos).
 */
export function HeroVideo({ srcMovil, srcEscritorio, className = "" }: HeroVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ahorroDeDatos = (navigator as Navigator & { connection?: Conexion }).connection?.saveData === true;

    const aplicar = () => {
      if (reducido.matches || ahorroDeDatos) {
        video.pause();
        setVisible(false);
        return;
      }
      // `muted` como propiedad: React no siempre lo serializa como atributo en el HTML del servidor.
      video.muted = true;
      if (!video.getAttribute("src")) {
        video.src = window.matchMedia(CONSULTA_MOVIL).matches ? srcMovil : srcEscritorio;
        video.preload = "auto";
        video.load();
      }
      video.play().catch(() => {
        // Autoplay bloqueado (p. ej., modo de bajo consumo en iOS): queda la foto.
      });
    };

    aplicar();
    reducido.addEventListener("change", aplicar);
    return () => reducido.removeEventListener("change", aplicar);
  }, [srcMovil, srcEscritorio]);

  if (fallo) return null;

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setVisible(true)}
      onError={() => setFallo(true)}
      className={`pointer-events-none transition-opacity duration-700 motion-reduce:hidden ${visible ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
