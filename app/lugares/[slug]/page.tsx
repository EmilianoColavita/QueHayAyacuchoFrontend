import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarX2, MapPin, Navigation, Plus } from "lucide-react";
import { getLugar, type LugarDetalle } from "@/lib/api";
import { agruparPorMes } from "@/lib/fechas";
import { recortar, textoEventos, urlComoLlegar, urlInstagram } from "@/lib/formato";
import { SLUG_RELLENO, slugsParaPrerender } from "@/lib/prerender";
import { site } from "@/lib/site";
import { TarjetaEvento } from "@/components/eventos/TarjetaEvento";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { Imagen } from "@/components/ui/Imagen";
import { InstagramIcon } from "@/components/ui/BrandIcons";
import { MapaLugar } from "@/components/lugares/MapaLugar";
import { PildoraEventos } from "@/components/lugares/PildoraEventos";
import { urlLugar } from "@/components/lugares/TarjetaLugar";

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

/** El contrato devuelve como máximo 20 `proximosEventos`. */
const MAX_PROXIMOS = 20;

export function generateStaticParams() {
  return slugsParaPrerender("lugares");
}

async function cargar(params: PageProps<"/lugares/[slug]">["params"]): Promise<LugarDetalle | null> {
  const { slug } = await params;
  if (slug === SLUG_RELLENO) return null;
  return getLugar(slug);
}

export async function generateMetadata({ params }: PageProps<"/lugares/[slug]">): Promise<Metadata> {
  const lugar = await cargar(params);
  if (!lugar) return { title: "Lugar no encontrado", robots: { index: false } };

  const titulo = `${lugar.nombre}: próximos eventos`;
  const descripcion = recortar(
    `Próximos eventos en ${lugar.nombre}${lugar.direccion ? `, ${lugar.direccion}` : ", Ayacucho"}. ${lugar.descripcion ?? "Fechas, horarios, cómo llegar y mapa."}`,
    158,
  );
  const url = urlLugar(lugar.slug);
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      description: descripcion,
      url,
      ...(lugar.imagenUrl && { images: [{ url: lugar.imagenUrl, width: 1200, height: 630, alt: lugar.nombre }] }),
    },
  };
}

/** JSON-LD schema.org/Place para que Google entienda dónde queda el lugar. */
function jsonLd(l: LugarDetalle) {
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    name: l.nombre,
    url: new URL(urlLugar(l.slug), site.url).toString(),
    ...(l.descripcion && { description: l.descripcion }),
    ...(l.imagenUrl && { image: l.imagenUrl }),
    ...(l.direccion && {
      address: {
        "@type": "PostalAddress",
        streetAddress: l.direccion,
        addressLocality: "Ayacucho",
        addressRegion: "Buenos Aires",
        addressCountry: "AR",
      },
    }),
    ...(l.latitud !== null && l.longitud !== null && {
      geo: { "@type": "GeoCoordinates", latitude: l.latitud, longitude: l.longitud },
    }),
    ...(l.googleMapsUrl && { hasMap: l.googleMapsUrl }),
    ...(l.instagram && { sameAs: [urlInstagram(l.instagram)] }),
  };
}

export default async function LugarPage({ params }: PageProps<"/lugares/[slug]">) {
  const lugar = await cargar(params);
  if (!lugar) notFound();

  const comoLlegar = urlComoLlegar(lugar);
  const eventos = lugar.proximosEventos.slice(0, MAX_PROXIMOS);
  const grupos = agruparPorMes(eventos);

  return (
    <div className="pb-14">
      <script
        type="application/ld+json"
        // JSON.stringify no escapa "<": se reemplaza para que un texto no pueda cerrar el <script>.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(lugar)).replace(/</g, "\\u003c") }}
      />

      <section className="relative isolate flex min-h-[56vh] items-end overflow-hidden bg-bosque text-white lg:min-h-[64vh]">
        <Imagen src={lugar.imagenUrl} alt={`Foto de ${lugar.nombre}`} sizes="100vw" variante="oscuro" className="-z-20" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-linear-to-b from-tinta/25 via-transparent via-35% to-tinta/85"
        />
        <div className="mx-auto w-full max-w-7xl px-5 pt-20 pb-8 lg:px-8 lg:pb-12">
          <Link
            href="/lugares"
            className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-tinta/40 py-1.5 pr-3.5 pl-2.5 text-[0.9rem] font-semibold backdrop-blur-sm transition-colors hover:bg-tinta/60"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Todos los lugares
          </Link>
          <h1 className="font-display max-w-[16ch] text-[clamp(2.6rem,11vw,5.5rem)] leading-[0.98] font-bold text-balance">
            {lugar.nombre}
          </h1>
          {lugar.direccion && (
            <p className="mt-3 flex items-center gap-1.5 text-[1.05rem]">
              <MapPin className="size-4.5 shrink-0 text-terracota-claro" aria-hidden="true" />
              {lugar.direccion}
            </p>
          )}
          <PildoraEventos cantidad={lugar.cantidadProximosEventos} className="mt-4.5" />
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-5 pt-7 [grid-template-areas:'info''eventos''mapa'] lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12 lg:px-8 lg:pt-12 lg:[grid-template-areas:'eventos_info''eventos_mapa']">
        <aside aria-labelledby="titulo-info" className="rounded-card bg-white p-5.5 shadow-card [grid-area:info]">
          <h2 id="titulo-info" className="font-display mb-2.5 text-[1.35rem] font-bold text-bosque">
            Sobre el lugar
          </h2>
          {lugar.descripcion && <p className="text-tinta-suave">{lugar.descripcion}</p>}
          {(comoLlegar || lugar.instagram) && (
            <div className="mt-5 flex flex-wrap gap-2.5">
              {comoLlegar && (
                <a
                  href={comoLlegar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
                >
                  <Navigation className="size-4.5" aria-hidden="true" />
                  Cómo llegar
                </a>
              )}
              {lugar.instagram && (
                <a
                  href={urlInstagram(lugar.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram de ${lugar.nombre}: @${lugar.instagram}`}
                  className="inline-flex min-h-11 flex-auto items-center justify-center gap-2 rounded-full border-[1.5px] border-linea bg-white px-5 font-semibold text-bosque transition-colors hover:border-bosque"
                >
                  <InstagramIcon className="size-4.5" />@{lugar.instagram}
                </a>
              )}
            </div>
          )}
        </aside>

        <section aria-labelledby="titulo-eventos" className="py-4 [grid-area:eventos] lg:py-0">
          <h2
            id="titulo-eventos"
            className="font-display text-[clamp(1.9rem,6vw,2.75rem)] leading-tight font-bold text-balance text-bosque [&_em]:font-medium [&_em]:text-terracota"
          >
            Próximos eventos en <em>{lugar.nombre}</em>
          </h2>

          {eventos.length === 0 ? (
            <div className="mt-7">
              <EstadoVacio
                Icono={CalendarX2}
                titulo="Por ahora no hay eventos cargados en este lugar"
                nivel="h3"
                recuadro
                acciones={[
                  { href: "/publicar", texto: "Publicá tu evento", Icono: Plus, estilo: "terracota" },
                  { href: "/agenda", texto: "Ver la agenda", estilo: "borde" },
                ]}
              >
                <p>¿Organizás algo acá? Cargalo gratis y lo sumamos a la agenda después de revisarlo.</p>
              </EstadoVacio>
            </div>
          ) : (
            <>
              <p className="mt-2 text-tinta-suave">
                {eventos.length === 1 ? "Hay 1 evento" : `Hay ${eventos.length} eventos`} por venir, ordenados por fecha.
                {lugar.cantidadProximosEventos > eventos.length && (
                  <> Te mostramos los {eventos.length} más cercanos; el resto, en la agenda.</>
                )}
              </p>
              {grupos.map((g) => (
                <section key={g.clave} aria-labelledby={`mes-${g.clave}`} className="mt-8">
                  <div className="mb-4 flex items-center gap-3">
                    <h3 id={`mes-${g.clave}`} className="font-display text-[1.45rem] font-bold whitespace-nowrap text-bosque">
                      {g.titulo}
                    </h3>
                    <span aria-hidden="true" className="h-px flex-1 bg-linea" />
                    <span className="text-sm whitespace-nowrap text-tinta-suave">{textoEventos(g.eventos.length)}</span>
                  </div>
                  <ul className="grid gap-5 sm:grid-cols-2">
                    {g.eventos.map((e) => (
                      <li key={e.id}>
                        <TarjetaEvento evento={e} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </section>

        <MapaLugar lugar={lugar} className="[grid-area:mapa]" />
      </div>
    </div>
  );
}
