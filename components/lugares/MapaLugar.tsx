import { mapaEmbed } from "@/lib/lugares";

type Props = {
  lugar: { nombre: string; direccion: string | null; latitud: number | null; longitud: number | null };
  className?: string;
};

/** Mapa embebido de OpenStreetMap con link al mapa grande. Sin coordenadas, no se muestra. */
export function MapaLugar({ lugar, className = "" }: Props) {
  const mapa = mapaEmbed(lugar);
  if (!mapa) return null;

  return (
    <aside aria-label="Mapa" className={`overflow-hidden rounded-card bg-white shadow-card ${className}`}>
      <iframe
        src={mapa.embed}
        title={`Mapa de ubicación de ${lugar.nombre}`}
        loading="lazy"
        className="block aspect-4/3 w-full border-0 bg-crema-200"
      />
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm text-tinta-suave">
        <span>{lugar.direccion ?? "Ubicación aproximada"}</span>
        <a
          href={mapa.grande}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold whitespace-nowrap text-terracota-600 hover:underline hover:underline-offset-3"
        >
          Ver mapa grande
        </a>
      </div>
    </aside>
  );
}
