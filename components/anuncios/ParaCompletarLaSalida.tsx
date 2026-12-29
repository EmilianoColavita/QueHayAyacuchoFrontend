import type { Anuncio } from "@/lib/api";
import { TarjetaAnuncio } from "./TarjetaAnuncio";

/**
 * Ficha del evento: anuncios afines a la categoría del evento (remís y cervecería en un recital,
 * una parrilla en una obra de teatro). El backend ya los ordena: primero los de la categoría.
 */
export function ParaCompletarLaSalida({ anuncios }: { anuncios: Anuncio[] }) {
  if (anuncios.length === 0) return null;

  return (
    <section aria-labelledby="salida-titulo" className="mx-auto max-w-7xl px-5 pt-4 pb-6 lg:px-8">
      <div className="mb-4 flex items-center gap-3">
        <h2 id="salida-titulo" className="font-display text-[1.45rem] font-bold text-bosque">
          Para completar <em className="font-medium text-terracota">la salida</em>
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-linea" />
      </div>
      <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
        {anuncios.slice(0, 3).map((a) => (
          <li key={a.id}>
            <TarjetaAnuncio anuncio={a} variante="compacta" />
          </li>
        ))}
      </ul>
    </section>
  );
}
