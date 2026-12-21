import type { EventoResumen } from "@/lib/api";
import { TarjetaEvento } from "@/components/eventos/TarjetaEvento";
import { TituloSeccion } from "@/components/ui/TituloSeccion";

/** Lo que viene después del finde, en tarjetas clásicas. */
export function Proximamente({ eventos }: { eventos: EventoResumen[] }) {
  if (eventos.length === 0) return null;

  return (
    <section aria-labelledby="prox-titulo" className="bg-crema-200 grano py-10 lg:py-14" data-revela>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <TituloSeccion id="prox-titulo" largo verMas={{ href: "/agenda", texto: "Ver agenda completa" }}>
          Próximamente <em>en la agenda</em>
        </TituloSeccion>
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {eventos.map((e) => (
            <li key={e.id}>
              <TarjetaEvento evento={e} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
