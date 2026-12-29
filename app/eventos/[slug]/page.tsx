import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getEvento, getEventos, getInstante, getLugar, type EventoDetalle } from "@/lib/api";
import { yaPaso } from "@/lib/fechas";
import {
  descripcionSeo,
  jsonLdEvento,
  jsonLdMigas,
  serializarJsonLd,
  tituloSeo,
  urlEvento,
} from "@/lib/evento";
import { site } from "@/lib/site";
import { SLUG_RELLENO } from "@/lib/prerender";
import { anunciosSeguros } from "@/lib/anuncios";
import { FichaEvento, type Relacionados } from "@/components/eventos/FichaEvento";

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

/** El slug de relleno (build sin backend) se resuelve como 404 sin llamar a la API. */
async function cargar(slug: string): Promise<EventoDetalle | null> {
  return slug === SLUG_RELLENO ? null : getEvento(slug);
}

export async function generateMetadata({ params }: PageProps<"/eventos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await cargar(slug);
  if (!e) return { title: "Evento no encontrado", robots: { index: false, follow: true } };

  const titulo = tituloSeo(e);
  const descripcion = descripcionSeo(e);
  const url = urlEvento(e.slug);
  // Open Graph con la foto del evento: es la vista previa del link en WhatsApp.
  const imagenes = e.imagenUrl ? [{ url: e.imagenUrl, width: 1200, height: 630, alt: e.titulo }] : undefined;

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "es_AR",
      siteName: site.nombre,
      title: titulo,
      description: descripcion,
      url,
      images: imagenes,
    },
    twitter: {
      card: imagenes ? "summary_large_image" : "summary",
      title: titulo,
      description: descripcion,
      images: imagenes,
    },
  };
}

/**
 * Eventos que se prerenderan en el build (los próximos). El resto se renderiza en la primera
 * visita y queda cacheado (ISR). Con Cache Components tiene que devolver al menos uno: si el
 * backend no responde en el build (p. ej. en Docker), va el slug de relleno, que termina en 404
 * sin llamar a la API.
 */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const { content } = await getEventos({ size: 20 });
    if (content.length > 0) return content.map((e) => ({ slug: e.slug }));
  } catch (error) {
    console.warn("[evento] Sin eventos para prerenderar en el build:", error);
  }
  return [{ slug: SLUG_RELLENO }];
}

/**
 * Los datos son todos cacheados, así que se esperan fuera de un <Suspense>: si el evento no
 * existe, notFound() corre antes de empezar a mandar la respuesta y el status es un 404 real
 * (importante para Google). Los eventos pasados responden 200 con el aviso "ya pasó".
 */
export default async function EventoPage({ params }: PageProps<"/eventos/[slug]">) {
  const { slug } = await params;
  const [evento, instante] = await Promise.all([cargar(slug), getInstante()]);
  if (!evento) notFound();

  const pasado = yaPaso(evento, new Date(instante));
  const [relacionados, anuncios] = await Promise.all([
    buscarRelacionados(evento),
    pasado ? [] : anunciosSeguros("ENTRE_EVENTOS", evento.categoria.slug),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLdEvento(evento)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLdMigas(evento)) }} />
      <FichaEvento evento={evento} pasado={pasado} relacionados={relacionados} anuncios={anuncios} />
    </>
  );
}

/**
 * "Más eventos": primero los del mismo lugar; si no hay, los de la misma categoría;
 * si tampoco, lo próximo de la agenda. Si el backend falla, la ficha sale igual sin esta sección.
 */
async function buscarRelacionados(e: EventoDetalle): Promise<Relacionados | null> {
  const otros = <T extends { slug: string }>(lista: T[]) => lista.filter((x) => x.slug !== e.slug);
  try {
    if (e.lugar) {
      const lugar = await getLugar(e.lugar.slug);
      const delLugar = otros(lugar?.proximosEventos ?? []);
      if (delLugar.length > 0) {
        return {
          titulo: (
            <>
              Más eventos en <em>{e.lugar.nombre}</em>
            </>
          ),
          href: `/lugares/${encodeURIComponent(e.lugar.slug)}`,
          eventos: delLugar,
        };
      }
    }

    const deCategoria = otros((await getEventos({ categoria: e.categoria.slug, size: 4 })).content);
    if (deCategoria.length > 0) {
      return {
        titulo: (
          <>
            Otros eventos de <em>{e.categoria.nombre.toLowerCase()}</em>
          </>
        ),
        href: `/agenda?categoria=${encodeURIComponent(e.categoria.slug)}`,
        eventos: deCategoria,
      };
    }

    const proximos = otros((await getEventos({ size: 4 })).content);
    return {
      titulo: (
        <>
          Lo que <em>se viene</em>
        </>
      ),
      href: "/agenda",
      eventos: proximos,
    };
  } catch (error) {
    console.error(`[evento] No se pudieron cargar los relacionados de ${e.slug}:`, error);
    return null;
  }
}
