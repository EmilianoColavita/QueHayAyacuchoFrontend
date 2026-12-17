import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatearFechaLarga } from "@/lib/fechas";
import type { NoticiaResumen } from "@/lib/api";
import { Imagen } from "@/components/ui/Imagen";

export const urlNoticia = (slug: string) => `/noticias/${encodeURIComponent(slug)}`;

type Props = {
  noticia: NoticiaResumen;
  sizes: string;
  /** La primera de la portada: foto más grande y, en escritorio, texto al costado. */
  principal?: boolean;
};

/** Tarjeta de noticia: foto, fecha, título y resumen. */
export function TarjetaNoticia({ noticia: n, sizes, principal = false }: Props) {
  return (
    <Link
      href={urlNoticia(n.slug)}
      className={`group flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${principal ? "lg:grid lg:grid-cols-[3fr_2fr]" : ""}`}
    >
      <div className={`relative overflow-hidden ${principal ? "aspect-1200/630 lg:aspect-auto lg:min-h-96" : "aspect-1200/630"}`}>
        <Imagen
          src={n.imagenUrl}
          alt={n.titulo}
          sizes={sizes}
          className="transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className={`flex flex-1 flex-col gap-2 p-5 ${principal ? "lg:justify-center lg:p-9" : ""}`}>
        <time dateTime={n.publicadaEn} className="text-sm font-semibold text-terracota-600">
          {formatearFechaLarga(n.publicadaEn)}
        </time>
        {principal ? (
          <h2 className="font-display text-[clamp(1.75rem,5vw,2.6rem)] leading-[1.05] font-bold text-balance text-tinta">
            {n.titulo}
          </h2>
        ) : (
          <h2 className="font-display text-xl leading-tight font-bold text-balance text-tinta">{n.titulo}</h2>
        )}
        {n.resumen && (
          <p className={`text-tinta-suave ${principal ? "text-lg" : "line-clamp-3"}`}>{n.resumen}</p>
        )}
        <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-2 font-semibold text-terracota-600">
          Leer nota
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
