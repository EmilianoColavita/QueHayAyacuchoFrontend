"use client";

import Link from "next/link";
import { CircleAlert, RotateCw } from "lucide-react";

/** Si el backend falla al cargar la ficha (no un 404: eso lo resuelve not-found.tsx). */
export default function ErrorEvento({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div role="alert" className="mx-auto flex max-w-2xl gap-3 rounded-card border border-terracota/40 bg-terracota-claro p-5 text-tinta">
        <CircleAlert className="mt-0.5 size-6 shrink-0 text-terracota-700" aria-hidden="true" />
        <div>
          <h1 className="text-[1.05rem] font-bold">No pudimos cargar este evento</h1>
          <p className="mt-1">Hubo un problema al conectar con el servidor. Probá de nuevo en unos minutos.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
            >
              <RotateCw className="size-4" aria-hidden="true" />
              Reintentar
            </button>
            <Link
              href="/agenda"
              className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-bosque px-5 font-semibold text-bosque hover:bg-bosque hover:text-crema"
            >
              Ver la agenda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
