// /a/{id}: clic en un anuncio. Registra el clic en el backend (POST /anuncios/{id}/clic) desde el
// servidor y redirige (302) al destino del comercio (WhatsApp, Instagram o su web). Los anuncios
// siempre linkean acá, nunca directo al destino: el backend no se expone al navegador y cada clic
// se cuenta para el reporte mensual del comercio.
//
// Si el anuncio ya no está vigente, el id no es válido o el backend falla, redirige al Home:
// un anuncio roto no puede dejar a nadie en una página de error.

import { headers } from "next/headers";
import { registrarClic } from "@/lib/api";

/** Respuesta común: nunca se cachea ni se indexa (cada pedido es un clic). */
const cabeceras = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

function redirigir(destino: string | URL) {
  return new Response(null, { status: 302, headers: { ...cabeceras, Location: destino.toString() } });
}

/** Solo destinos http(s): nada de `javascript:` ni esquemas raros aunque vengan del backend. */
function destinoSeguro(url: string): URL | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

/** IP real del navegador, tal como la dejó el proxy (Traefik en Dokploy) en X-Forwarded-For. */
async function ipCliente(): Promise<string | null> {
  const h = await headers();
  return h.get("x-forwarded-for")?.trim() || h.get("x-real-ip")?.trim() || null;
}

/** Relativo: detrás del proxy, `request.url` puede traer el host interno del contenedor. */
const alHome = "/";

export async function GET(_request: Request, { params }: RouteContext<"/a/[id]">) {
  const { id } = await params;

  if (!/^\d{1,12}$/.test(id)) return redirigir(alHome);

  try {
    const destino = await registrarClic(Number(id), await ipCliente());
    const seguro = destino ? destinoSeguro(destino) : null;
    if (!seguro) {
      if (destino) console.error(`[anuncios] Destino inválido para el anuncio ${id}: ${destino}`);
      return redirigir(alHome);
    }
    return redirigir(seguro);
  } catch (error) {
    console.error(`[anuncios] No se pudo registrar el clic del anuncio ${id}:`, error);
    return redirigir(alHome);
  }
}
