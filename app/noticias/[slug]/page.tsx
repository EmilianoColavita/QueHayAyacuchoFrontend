import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { getNoticia, type NoticiaDetalle } from "@/lib/api";
import { formatearFechaLarga } from "@/lib/fechas";
import { parrafos, recortar } from "@/lib/formato";
import { SLUG_RELLENO, slugsParaPrerender } from "@/lib/prerender";
import { site } from "@/lib/site";
import { Imagen } from "@/components/ui/Imagen";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { urlNoticia } from "@/components/noticias/TarjetaNoticia";

/**
 * Un slug que no se prerenderó en el build espera la página completa en lugar de servir el
 * "fallback shell" de Partial Prefetching (que sale con 200 antes de saber si existe). Así un
 * slug inexistente responde un 404 real desde la primera visita, no un soft 404 con noindex.
 * Exige que todo lo que usa la página esté cacheado ("use cache"), cosa que ya cumple lib/api.
 * `instant = false` declara que la ruta bloquea a propósito en `params` (si no, `next dev`
 * avisa "URL data outside of Suspense"): el slug decide si la respuesta es 200 o 404.
 */
export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return slugsParaPrerender("noticias");
}

async function cargar(params: PageProps<"/noticias/[slug]">["params"]): Promise<NoticiaDetalle | null> {
  const { slug } = await params;
  if (slug === SLUG_RELLENO) return null;
  return getNoticia(slug);
}

/** Bajada para meta description y Open Graph: el resumen o, si no hay, el comienzo del contenido. */
const bajada = (n: NoticiaDetalle) => recortar(n.resumen ?? parrafos(n.contenido)[0] ?? site.descripcion, 158);

export async function generateMetadata({ params }: PageProps<"/noticias/[slug]">): Promise<Metadata> {
  const noticia = await cargar(params);
  if (!noticia) return { title: "Noticia no encontrada", robots: { index: false } };

  const url = urlNoticia(noticia.slug);
  return {
    title: noticia.titulo,
    description: bajada(noticia),
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: noticia.titulo,
      description: bajada(noticia),
      url,
      publishedTime: noticia.publicadaEn,
      ...(noticia.imagenUrl && { images: [{ url: noticia.imagenUrl, width: 1200, height: 630, alt: noticia.titulo }] }),
    },
  };
}

/** JSON-LD schema.org/NewsArticle. */
function jsonLd(n: NoticiaDetalle) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: n.titulo,
    description: bajada(n),
    datePublished: n.publicadaEn,
    mainEntityOfPage: new URL(urlNoticia(n.slug), site.url).toString(),
    ...(n.imagenUrl && { image: [n.imagenUrl] }),
    publisher: { "@type": "Organization", name: site.nombre, url: site.url },
  };
}

export default async function NoticiaPage({ params }: PageProps<"/noticias/[slug]">) {
  const noticia = await cargar(params);
  if (!noticia) notFound();

  const url = new URL(urlNoticia(noticia.slug), site.url).toString();
  const compartir = `https://wa.me/?text=${encodeURIComponent(`${noticia.titulo} ${url}`)}`;
  const cuerpo = parrafos(noticia.contenido);

  return (
    <article className="mx-auto max-w-3xl px-5 pt-8 pb-14 lg:pt-12">
      <script
        type="application/ld+json"
        // JSON.stringify no escapa "<": se reemplaza para que un texto no pueda cerrar el <script>.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(noticia)).replace(/</g, "\\u003c") }}
      />

      <Link
        href="/noticias"
        className="inline-flex items-center gap-1.5 rounded-full font-semibold text-terracota-600 transition-colors hover:text-terracota"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Todas las noticias
      </Link>

      <header className="mt-5">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-tinta-suave">
          <CalendarDays className="size-4 text-terracota" aria-hidden="true" />
          <time dateTime={noticia.publicadaEn}>{formatearFechaLarga(noticia.publicadaEn)}</time>
        </p>
        <h1 className="font-display mt-3 text-[clamp(2.2rem,7vw,3.75rem)] leading-[1.02] font-bold text-balance text-bosque">
          {noticia.titulo}
        </h1>
        {noticia.resumen && <p className="mt-4 text-xl leading-snug text-tinta-suave">{noticia.resumen}</p>}
      </header>

      <div className="relative -mx-5 mt-7 aspect-1200/630 overflow-hidden sm:mx-0 sm:rounded-card sm:shadow-card">
        <Imagen src={noticia.imagenUrl} alt={noticia.titulo} sizes="(min-width: 768px) 768px, 100vw" />
      </div>

      {cuerpo.length > 0 && (
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-tinta">
          {cuerpo.map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
      )}

      <footer className="mt-10 flex flex-wrap items-center gap-3 border-t border-linea pt-6">
        <a
          href={compartir}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
        >
          <WhatsAppIcon className="size-4.5" />
          Compartir por WhatsApp
        </a>
        <Link
          href="/agenda"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-linea bg-white px-5 font-semibold text-bosque transition-colors hover:border-bosque"
        >
          <CalendarDays className="size-4.5" aria-hidden="true" />
          Ver la agenda
        </Link>
      </footer>
    </article>
  );
}
