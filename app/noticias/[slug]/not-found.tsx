import { CalendarDays, Newspaper } from "lucide-react";
import { EstadoVacio } from "@/components/ui/EstadoVacio";

export default function NoticiaNoEncontrada() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <EstadoVacio
        Icono={Newspaper}
        antetitulo="Error 404"
        nivel="h1"
        titulo={
          <>
            Esta noticia <em>no existe</em>
          </>
        }
        acciones={[
          { href: "/noticias", texto: "Ver todas las noticias", Icono: Newspaper, estilo: "bosque" },
          { href: "/agenda", texto: "Ir a la agenda", Icono: CalendarDays, estilo: "borde" },
        ]}
      >
        <p>Puede que el link esté mal escrito o que la nota se haya dado de baja.</p>
      </EstadoVacio>
    </div>
  );
}
