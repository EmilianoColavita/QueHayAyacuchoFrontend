import type { Anuncio, EventoResumen } from "@/lib/api";
import { intercalar } from "@/lib/anuncios";
import { TarjetaEvento } from "@/components/eventos/TarjetaEvento";
import { TarjetaAnuncio } from "@/components/anuncios/TarjetaAnuncio";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

const SIZES = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

/**
 * Lo que viene después del finde, en tarjetas clásicas. Con moderación: a lo sumo UN anuncio
 * ENTRE_EVENTOS, después del tercer evento (con 5 eventos + el anuncio, la grilla de 3 queda pareja).
 */
export function Proximamente({ eventos, anuncio = null }: { eventos: EventoResumen[]; anuncio?: Anuncio | null }) {
  if (eventos.length === 0) return null;

  const items = anuncio ? intercalar(eventos.slice(0, 5), [anuncio]) : intercalar(eventos, []);

  return (
    <section aria-labelledby="prox-titulo" className="bg-crema-200 grano py-10 lg:py-14" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <TituloSeccion id="prox-titulo" largo verMas={{ href: "/agenda", texto: "Ver agenda completa" }}>
          Próximamente <em>en la agenda</em>
        </TituloSeccion>
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {items.map((item) =>
            item.tipo === "evento" ? (
              <li key={item.evento.id}>
                <TarjetaEvento evento={item.evento} sizes={SIZES} />
              </li>
            ) : (
              <li key={`anuncio-${item.anuncio.id}`}>
                {/* Sobre el fondo crema-200 de la sección, el anuncio va en blanco para despegarse. */}
                <TarjetaAnuncio anuncio={item.anuncio} sizes={SIZES} fondo="blanco" />
              </li>
            ),
          )}
        </ul>
      </div>
    </section>
  );
}
