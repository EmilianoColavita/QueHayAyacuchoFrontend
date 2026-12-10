// Página de diagnóstico de la capa lib/api (solo en desarrollo).
// Muestra lo que devuelve cada función, con mocks o con el backend real según USE_MOCKS.
// Se elimina en la etapa 7.

import { notFound } from "next/navigation";
import {
  getCategorias,
  getEvento,
  getEventos,
  getEventosCuando,
  getLugar,
  getLugares,
  getNoticia,
  getNoticias,
  getSitemap,
} from "@/lib/api";
import { formatearPrecio } from "@/lib/formato";
import { formatearRangoEvento, partesBadge } from "@/lib/fechas";

export default async function DevApiPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const [hoy, finde, mes, destacados, proximos, categorias, lugares, noticias] = await Promise.all([
    getEventosCuando("hoy"),
    getEventosCuando("finde"),
    getEventosCuando("mes"),
    getEventos({ destacado: true }),
    getEventos({ size: 100 }),
    getCategorias(),
    getLugares(),
    getNoticias(),
  ]);

  const primerEvento = proximos.content[0];
  const [evento, lugar, noticia, inexistente, busqueda, sitemap] = await Promise.all([
    primerEvento ? getEvento(primerEvento.slug) : null,
    lugares[0] ? getLugar(lugares[0].slug) : null,
    noticias.content[0] ? getNoticia(noticias.content[0].slug) : null,
    getEvento("no-existe-este-evento"),
    getEventos({ q: "pena" }),
    getSitemap(),
  ]);
  const pasado = sitemap.eventos.find((e) => !proximos.content.some((p) => p.slug === e.slug));
  const eventoPasado = pasado ? await getEvento(pasado.slug) : null;

  const fuente = process.env.USE_MOCKS === "true" ? "MOCKS" : (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-5 py-10">
      <header>
        <h1 className="font-display text-4xl font-bold text-bosque">Diagnóstico de lib/api</h1>
        <p className="mt-2 text-tinta-suave">
          Fuente de datos: <strong>{fuente}</strong>
        </p>
      </header>

      <Bloque titulo={`Próximos (${proximos.totalElements})`}>
        <table className="w-full text-left text-sm">
          <tbody>
            {proximos.content.map((e) => {
              const b = partesBadge(e.fechaInicio);
              return (
                <tr key={e.id} className="border-b border-linea">
                  <td className="py-1 pr-3 font-mono whitespace-nowrap">
                    {b.dia} {b.numero} {b.mes}
                  </td>
                  <td className="pr-3">
                    {e.destacado && "★ "}
                    {e.titulo}
                  </td>
                  <td className="pr-3 text-tinta-suave">{formatearRangoEvento(e)}</td>
                  <td className="pr-3">{e.lugar?.nombre ?? "Lugar a confirmar"}</td>
                  <td>{formatearPrecio(e.precio, e.gratis) ?? "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Bloque>

      <Bloque titulo="Filtros rápidos">
        <Lista nombre="Hoy" items={hoy.content.map((e) => e.titulo)} />
        <Lista nombre="Este finde" items={finde.content.map((e) => e.titulo)} />
        <Lista nombre="Este mes" items={mes.content.map((e) => e.titulo)} />
        <Lista nombre="Destacados" items={destacados.content.map((e) => e.titulo)} />
        <Lista nombre='Búsqueda q="pena"' items={busqueda.content.map((e) => e.titulo)} />
      </Bloque>

      <Bloque titulo="Categorías, lugares y noticias">
        <Lista nombre="Categorías" items={categorias.map((c) => `${c.nombre} (${c.icono})`)} />
        <Lista nombre="Lugares" items={lugares.map((l) => `${l.nombre} — ${l.cantidadProximosEventos} próximos`)} />
        <Lista nombre="Noticias" items={noticias.content.map((n) => n.titulo)} />
        <Lista
          nombre="Sitemap"
          items={[
            `${sitemap.eventos.length} eventos`,
            `${sitemap.lugares.length} lugares`,
            `${sitemap.noticias.length} noticias`,
          ]}
        />
        <p className="text-sm">
          Evento pasado (detalle): <strong>{eventoPasado?.titulo ?? "(ninguno)"}</strong>
          {eventoPasado && ` — ${formatearRangoEvento(eventoPasado)}`}
        </p>
        <p className="text-sm">
          getEvento(&quot;no-existe-este-evento&quot;) → <code>{JSON.stringify(inexistente)}</code>
        </p>
      </Bloque>

      <Bloque titulo="JSON de detalle">
        <Json valor={{ evento, lugar, noticia }} />
      </Bloque>
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-card bg-white p-6 shadow-card">
      <h2 className="font-display text-2xl font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}

function Lista({ nombre, items }: { nombre: string; items: string[] }) {
  return (
    <p className="text-sm">
      <strong>{nombre}:</strong> {items.length ? items.join(" · ") : <em>(vacío)</em>}
    </p>
  );
}

function Json({ valor }: { valor: unknown }) {
  return <pre className="max-h-[32rem] overflow-auto rounded-xl bg-crema-200 p-4 text-xs">{JSON.stringify(valor, null, 2)}</pre>;
}
