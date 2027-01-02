import Image from "next/image";
import type { ReactNode } from "react";
import { Globe } from "lucide-react";
import type { Anuncio, DestinoTipo } from "@/lib/api";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";

/** Rótulo «Auspicia · Rubro» de todo anuncio: deja claro que es publicidad y no un evento de la agenda. */
export function EtiquetaAuspicia({ rubro, className = "" }: { rubro?: string; className?: string }) {
  return (
    <span className={`block truncate text-[0.78rem] leading-tight font-medium ${className}`}>
      <span className="font-bold">Auspicia</span>
      {rubro && ` · ${rubro}`}
    </span>
  );
}

/** Iniciales del comercio para cuando no hay logo («Parrilla El Fogón» → «PF»). */
function iniciales(nombre: string): string {
  const palabras = nombre.split(/\s+/).filter((p) => p.length > 2 || /^\p{Lu}/u.test(p));
  return (palabras.length > 1 ? palabras[0][0] + palabras[palabras.length - 1][0] : nombre.slice(0, 2)).toUpperCase();
}

/** Los logos SVG (o en data URI) se sirven tal cual: el optimizador de imágenes no los procesa. */
const sinOptimizar = (url: string) => url.startsWith("data:") || /\.svg($|\?)/i.test(url);

type LogoProps = {
  anuncio: Pick<Anuncio, "comercio" | "logoUrl">;
  /** Tamaño y forma: por defecto, un cuadrado de esquinas redondeadas (la tarjeta en línea). */
  className?: string;
  /** "cubrir": el logo llena el cuadro (recortado al centro); "contener": entra entero, con fondo blanco. */
  ajuste?: "cubrir" | "contener";
  sizes?: string;
};

/**
 * Logo del comercio (con sus propios colores), o un bloque verde con sus iniciales. Es
 * decorativo: el nombre va siempre al lado o debajo.
 */
export function LogoComercio({ anuncio, className = "size-14 rounded-xl", ajuste = "cubrir", sizes = "96px" }: LogoProps) {
  if (anuncio.logoUrl) {
    return (
      <span className={`relative block shrink-0 overflow-hidden bg-white ${className}`}>
        <Image
          src={anuncio.logoUrl}
          alt=""
          fill
          sizes={sizes}
          unoptimized={sinOptimizar(anuncio.logoUrl)}
          className={ajuste === "cubrir" ? "object-cover" : "object-contain"}
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`font-display grid shrink-0 place-items-center bg-bosque font-bold text-crema ${className}`}
    >
      {iniciales(anuncio.comercio)}
    </span>
  );
}

const CANALES: Record<DestinoTipo, { texto: string; Icono: (p: { className?: string }) => ReactNode }> = {
  WHATSAPP: { texto: "WhatsApp", Icono: WhatsAppIcon },
  INSTAGRAM: { texto: "Instagram", Icono: InstagramIcon },
  WEB: { texto: "Web", Icono: (p) => <Globe {...p} aria-hidden="true" /> },
};

/** Canal al que lleva el anuncio. Si el backend no manda el tipo, se muestra como «Web». */
export const canalDe = (a: Pick<Anuncio, "destinoTipo">) => CANALES[a.destinoTipo ?? "WEB"] ?? CANALES.WEB;

/**
 * Ícono y nombre del canal («WhatsApp», «Instagram» o «Web»). El link es la tarjeta entera.
 * Con `soloIcono`, el nombre queda solo para lectores de pantalla.
 */
export function CanalAnuncio({
  anuncio,
  className = "",
  iconoClassName = "size-4.5",
  soloIcono = false,
}: {
  anuncio: Pick<Anuncio, "destinoTipo">;
  className?: string;
  iconoClassName?: string;
  soloIcono?: boolean;
}) {
  const { texto, Icono } = canalDe(anuncio);
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${className}`}>
      <Icono className={`shrink-0 ${iconoClassName}`} />
      <span className={soloIcono ? "sr-only" : undefined}>{texto}</span>
    </span>
  );
}
