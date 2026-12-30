import type { Anuncio, DiaISO, EventoResumen } from "@/lib/api";
import { GrillaDestacados } from "@/components/eventos/TarjetaDestacada";
import { FilasEventos } from "@/components/eventos/FilasEventos";
import { TarjetaAnuncio } from "@/components/anuncios/TarjetaAnuncio";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

/**
 * Lo que viene después del finde: destacados en tarjeta y los demás en filas. Con moderación:
 * a lo sumo UN anuncio ENTRE_EVENTOS, después de la lista (no la corta).
 */
export function Proximamente({ eventos, hoy, anuncio = null }: { eventos: EventoResumen[]; hoy: DiaISO; anuncio?: Anuncio | null }) {
  if (eventos.length === 0) return null;
  const destacados = eventos.filter((e) => e.destacado);
  const normales = eventos.filter((e) => !e.destacado);

  return (
    <section aria-labelledby="prox-titulo" className="bg-crema-200 grano py-10 lg:py-14" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <TituloSeccion id="prox-titulo" largo verMas={{ href: "/agenda", texto: "Ver agenda completa" }}>
          Próximamente <em>en la agenda</em>
        </TituloSeccion>
        <GrillaDestacados
          eventos={destacados}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="mb-8 lg:grid-cols-3 lg:gap-6"
        />
        <FilasEventos eventos={normales} hoy={hoy} etiqueta="Próximos eventos" />
        {anuncio && (
          <div className="mt-8 max-w-2xl">
            {/* Sobre el fondo crema-200 de la sección, el anuncio va en blanco para despegarse. */}
            <TarjetaAnuncio anuncio={anuncio} variante="compacta" fondo="blanco" />
          </div>
        )}
      </div>
    </section>
  );
}
