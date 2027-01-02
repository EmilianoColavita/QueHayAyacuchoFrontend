// /robots.txt: todo lo público se puede rastrear; se bloquea lo que no es contenido.
// La URL base sale de NEXT_PUBLIC_SITE_URL (lib/site.ts), que se incrusta en el build.
//
// Ojo: las variantes de /agenda que no conviene indexar (búsquedas, combinaciones de filtros)
// NO se bloquean acá: llevan `noindex` en su metadata, y Google tiene que poder rastrearlas
// para verlo.

import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin", // panel de moderación (más adelante)
        "/dev", // páginas de diagnóstico de desarrollo
        "/eventos/*/calendario", // descarga del .ics de "Agregar al calendario"
        "/busqueda", // índice JSON del buscador de la barra
        "/a/", // clics en anuncios (cuentan el clic y redirigen al comercio)
      ],
    },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
