import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { AlertTriangle } from "lucide-react";
import { getCategorias, type Categoria } from "@/lib/api";
import { FormularioPublicar } from "@/components/publicar/FormularioPublicar";

export const metadata: Metadata = {
  title: "Sumá tu evento gratis",
  description:
    "¿Organizás algo en Ayacucho? Sumá tu evento gratis a la agenda cultural de la ciudad: completás el formulario o nos mandás el flyer por WhatsApp, lo revisamos y sale en la agenda.",
  openGraph: {
    title: "Sumá tu evento gratis a Que hay Ayacucho",
    description: "Completás el formulario, lo revisamos y sale en la agenda cultural de Ayacucho.",
    url: "/publicar",
  },
  alternates: { canonical: "/publicar" },
};

/**
 * Categorías para el select. Si el back no responde (p. ej. durante el build), la página
 * muestra un aviso y se revalida en un minuto en vez de quedar así días enteros.
 */
async function categoriasParaFormulario(): Promise<Categoria[] | null> {
  "use cache";
  cacheTag("categorias");
  try {
    const categorias = await getCategorias();
    cacheLife("days");
    return categorias;
  } catch (error) {
    console.error("[publicar] No se pudieron cargar las categorías:", error);
    cacheLife({ stale: 30, revalidate: 60, expire: 300 });
    return null;
  }
}

export default async function PublicarPage() {
  const categorias = await categoriasParaFormulario();

  if (!categorias?.length) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <h1 className="font-display text-4xl font-bold text-bosque">Sumá tu evento</h1>
        <p className="mt-6 flex items-start gap-2.5 rounded-2xl bg-red-50 px-4 py-3.5 text-red-700" role="alert">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          No pudimos cargar el formulario en este momento. Probá de nuevo en unos minutos.
        </p>
      </div>
    );
  }

  return <FormularioPublicar categorias={categorias} />;
}
