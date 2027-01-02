// GET /busqueda: índice liviano de próximos eventos y lugares para el buscador predictivo de la
// barra superior. El navegador lo pide recién cuando se abre el buscador. Cacheado (lib/indice-busqueda).

import { getIndiceBusqueda } from "@/lib/indice-busqueda";

export async function GET() {
  return Response.json(await getIndiceBusqueda(), {
    headers: { "X-Robots-Tag": "noindex" },
  });
}
