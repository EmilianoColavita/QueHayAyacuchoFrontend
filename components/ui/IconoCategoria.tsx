import { Drama, Music, Sparkles, Store, Trophy, Utensils, type LucideIcon } from "lucide-react";

/** `icono` viene del backend como nombre de lucide. Si llega uno desconocido, va un genérico. */
const iconos: Record<string, LucideIcon> = {
  music: Music,
  drama: Drama,
  store: Store,
  trophy: Trophy,
  sparkles: Sparkles,
  utensils: Utensils,
};

export function IconoCategoria({ icono, className = "size-4" }: { icono: string | null; className?: string }) {
  const Icono = (icono && iconos[icono]) || Sparkles;
  return <Icono className={className} aria-hidden="true" />;
}
