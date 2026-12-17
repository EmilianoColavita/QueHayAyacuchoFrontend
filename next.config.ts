import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

type RemotePattern = NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]>[number];

/**
 * Orígenes de las imágenes del backend, desde MEDIA_URL (lista separada por comas).
 * Ej.: dev  → http://localhost:8080/media
 *      prod → https://api.<dominio>/media   (o un CDN más adelante)
 * Ojo: next.config se evalúa en el BUILD. En Docker, MEDIA_URL tiene que estar
 * disponible como build-arg.
 */
function patronesMedia(): { patrones: RemotePattern[]; hayLocal: boolean } {
  const urls = (process.env.MEDIA_URL ?? "http://localhost:8080/media")
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);

  const patrones = urls.map((u): RemotePattern => {
    const url = new URL(u);
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: `${url.pathname.replace(/\/+$/, "")}/**`,
    };
  });
  const hayLocal = patrones.some((p) => ["localhost", "127.0.0.1", "::1"].includes(p.hostname));
  return { patrones, hayLocal };
}

export default function config(phase: string): NextConfig {
  const { patrones, hayLocal } = patronesMedia();
  const esDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    // Build autocontenido para la imagen Docker (.next/standalone con server.js). Ver Dockerfile.
    output: "standalone",
    cacheComponents: true,
    partialPrefetching: true,
    experimental: {
      serverActions: {
        // "Publicá tu evento" sube una imagen de hasta 5 MB por Server Action (default: 1 MB).
        bodySizeLimit: "6mb",
      },
    },
    images: {
      remotePatterns: [
        ...patrones,
        // Fotos de los mocks (forma objeto sin `search` para permitir los query params de Unsplash).
        { protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-*" },
      ],
      // El optimizador de Next bloquea IPs locales por defecto. Solo en `next dev`
      // y solo si MEDIA_URL apunta a localhost (backend local), lo permitimos.
      dangerouslyAllowLocalIP: esDev && hayLocal,
    },
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}
