// POST /anuncios/{id}/clic. Solo servidor y sin caché: es una mutación (suma un clic al contador
// diario del comercio). La llama la ruta /a/[id], que después redirige al destino: así el
// navegador nunca habla con el backend ni ve el destino antes de hacer clic.

import { apiBaseUrl, usarMocks } from "./client";
import { mockClic } from "./mocks";
import type { ClicRegistrado } from "./types";

/**
 * Registra el clic y devuelve la URL de destino, o `null` si el anuncio no existe o ya no está
 * vigente (404). Lanza si el backend falla o no responde.
 * `ipCliente` va en X-Forwarded-For, para que el back pueda descartar clics repetidos.
 */
export async function registrarClic(id: number, ipCliente: string | null): Promise<string | null> {
  if (usarMocks()) return mockClic(id)?.destinoUrl ?? null;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (ipCliente) headers["X-Forwarded-For"] = ipCliente;

  const res = await fetch(`${apiBaseUrl()}/anuncios/${id}/clic`, { method: "POST", headers, cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`El backend respondió ${res.status} al registrar el clic del anuncio ${id}`);
  return ((await res.json()) as ClicRegistrado).destinoUrl;
}
