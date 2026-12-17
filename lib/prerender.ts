// Slugs para generateStaticParams de las fichas (lugares, noticias).
//
// Con Cache Components, generateStaticParams tiene que devolver al menos un valor. Si el
// backend no responde en el build (p. ej. en Docker) o todavía no hay datos, se devuelve un
// slug de relleno que la página resuelve con notFound() sin llamar a la API. El resto de los
// slugs se renderiza en el primer pedido y queda cacheado.

import { getSitemap, type Sitemap } from "@/lib/api";

export const SLUG_RELLENO = "_";

export async function slugsParaPrerender(tipo: keyof Sitemap): Promise<{ slug: string }[]> {
  try {
    const entradas = (await getSitemap())[tipo];
    if (entradas.length > 0) return entradas.map(({ slug }) => ({ slug }));
  } catch (error) {
    console.warn(`[prerender] No se pudo leer el sitemap (${tipo}); se renderiza en el primer pedido.`, error);
  }
  return [{ slug: SLUG_RELLENO }];
}
