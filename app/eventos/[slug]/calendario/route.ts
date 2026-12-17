// "Agregar al calendario": descarga el .ics del evento (GET /eventos/{slug}/calendario).
// Un link común funciona mejor en el celular que un archivo armado en el navegador.

import { getEvento } from "@/lib/api";
import { ahora } from "@/lib/fechas";
import { generarIcs } from "@/lib/evento";

export async function GET(_request: Request, { params }: RouteContext<"/eventos/[slug]/calendario">) {
  const { slug } = await params;
  const evento = await getEvento(slug);
  if (!evento) return new Response("Evento no encontrado", { status: 404 });

  return new Response(generarIcs(evento, ahora()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${evento.slug}.ics"`,
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
