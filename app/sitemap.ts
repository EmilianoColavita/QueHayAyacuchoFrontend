// /sitemap.xml dinámico: páginas fijas + eventos, lugares y noticias del backend (GET /sitemap).
//
// - Cacheado ("use cache"): se prerenderiza en el build y se regenera cada hora, o antes si el
//   admin invalida los tags `eventos`, `lugares` o `noticias`.
// - Si el backend no responde (p. ej. en el build de Docker), igual devuelve las páginas fijas,
//   pero con una vida corta para reintentar enseguida en vez de quedar incompleto una hora.
// - Los eventos pasados van igual: su ficha sigue respondiendo 200 ("Este evento ya pasó").

import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getSitemap, type EntradaSitemap, type Sitemap } from "@/lib/api";
import { site } from "@/lib/site";

type Entrada = MetadataRoute.Sitemap[number];

const absoluta = (path: string) => new URL(path, site.url).toString();

/** La fecha más reciente de una lista de entradas (para el lastModified de los listados). */
function ultimaActualizacion(entradas: EntradaSitemap[]): Date | undefined {
  const tiempos = entradas.map((e) => new Date(e.actualizadoEn).getTime()).filter(Number.isFinite);
  return tiempos.length > 0 ? new Date(Math.max(...tiempos)) : undefined;
}

function fichas(prefijo: string, entradas: EntradaSitemap[], extra: Partial<Entrada>): Entrada[] {
  return entradas.map((e) => ({
    url: absoluta(`${prefijo}/${encodeURIComponent(e.slug)}`),
    lastModified: new Date(e.actualizadoEn),
    ...extra,
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag("eventos", "lugares", "noticias");

  let datos: Sitemap;
  try {
    datos = await getSitemap();
    cacheLife("hours");
  } catch (error) {
    console.warn("[sitemap] No se pudo leer el sitemap del backend; solo van las páginas fijas.", error);
    cacheLife({ stale: 60, revalidate: 60, expire: 300 });
    datos = { eventos: [], lugares: [], noticias: [] };
  }

  const eventos = ultimaActualizacion(datos.eventos);
  const lugares = ultimaActualizacion(datos.lugares);
  const noticias = ultimaActualizacion(datos.noticias);

  const fijas: Entrada[] = [
    { url: absoluta("/"), lastModified: eventos, changeFrequency: "daily", priority: 1 },
    { url: absoluta("/agenda"), lastModified: eventos, changeFrequency: "daily", priority: 0.9 },
    { url: absoluta("/lugares"), lastModified: lugares, changeFrequency: "weekly", priority: 0.6 },
    { url: absoluta("/noticias"), lastModified: noticias, changeFrequency: "weekly", priority: 0.6 },
    { url: absoluta("/publicar"), changeFrequency: "monthly", priority: 0.4 },
    { url: absoluta("/anunciar"), changeFrequency: "monthly", priority: 0.4 },
  ];

  return [
    ...fijas,
    ...fichas("/eventos", datos.eventos, { changeFrequency: "weekly", priority: 0.8 }),
    ...fichas("/lugares", datos.lugares, { changeFrequency: "weekly", priority: 0.5 }),
    ...fichas("/noticias", datos.noticias, { changeFrequency: "monthly", priority: 0.5 }),
  ];
}
