import { CalendarDays, MapPin, MapPinOff } from "lucide-react";
import { EstadoVacio } from "@/components/ui/EstadoVacio";

export default function LugarNoEncontrado() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <EstadoVacio
        Icono={MapPinOff}
        antetitulo="Error 404"
        nivel="h1"
        titulo={
          <>
            Este lugar <em>no existe</em>
          </>
        }
        acciones={[
          { href: "/lugares", texto: "Ver todos los lugares", Icono: MapPin, estilo: "bosque" },
          { href: "/agenda", texto: "Ir a la agenda", Icono: CalendarDays, estilo: "borde" },
        ]}
      >
        <p>
          Puede que el link esté mal escrito o que el lugar se haya dado de baja. Fijate en el listado de lugares o en la
          agenda.
        </p>
      </EstadoVacio>
    </div>
  );
}
