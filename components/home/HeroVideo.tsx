"use client";

import { useEffect, useRef, useState } from "react";

type Conexion = { saveData?: boolean };

/**
 * Video de fondo del hero, en loop y sin sonido. Es decorativo: la foto del hero queda
 * debajo como respaldo, así que si el video no carga no se rompe nada.
 *
 * - No se descarga ni se reproduce con `prefers-reduced-motion: reduce` ni con
 *   "Ahorro de datos" activado: en esos casos queda la foto fija.
 * - Aparece con un fundido recién cuando tiene el primer cuadro (sin flash negro).
 */
export function HeroVideo({ src, className = "" }: { src: string; className?: string }) {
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
      if (video.preload !== "auto") {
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
  }, []);

  if (fallo) return null;

  return (
    <video
      ref={ref}
      src={src}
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
