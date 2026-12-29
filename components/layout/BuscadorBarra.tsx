"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { EntradaBusqueda } from "@/lib/busqueda";
import { BuscadorPredictivo } from "./BuscadorPredictivo";

/**
 * Lupa de la barra superior (como en la propuesta de la socia): abre, debajo de la barra, el
 * buscador predictivo de siempre. El índice (próximos eventos y lugares) se pide a GET /busqueda
 * recién la primera vez que se abre; mientras llega, el buscador igual busca en la agenda.
 *
 * Con el panel abierto la barra pasa a la versión crema entera (data-menu-abierto, igual que el
 * menú del celular). Se cierra con Escape, tocando afuera o al elegir un resultado.
 */
export function BuscadorBarra() {
  const [abierto, setAbierto] = useState(false);
  const [indice, setIndice] = useState<EntradaBusqueda[]>([]);
  const pedido = useRef(false);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    if (!pedido.current) {
      pedido.current = true;
      fetch("/busqueda")
        .then((r) => (r.ok ? (r.json() as Promise<EntradaBusqueda[]>) : []))
        .then(setIndice)
        .catch(() => {
          pedido.current = false; // se reintenta la próxima vez que se abra
        });
    }

    const barra = document.getElementById("barra");
    barra?.setAttribute("data-menu-abierto", "");
    // El buscador maneja su propio Escape (cerrar la lista, borrar el texto); si no lo usó, cierra el panel.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      barra?.removeAttribute("data-menu-abierto");
    };
  }, [abierto]);

  return (
    <>
      <button
        ref={boton}
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls="buscador-barra"
        aria-label={abierto ? "Cerrar el buscador" : "Buscar eventos o lugares"}
        data-boton-buscar
        className="grid size-11 shrink-0 place-items-center rounded-full text-bosque transition-colors hover:bg-crema-200"
      >
        {abierto ? <X className="size-5.5" aria-hidden="true" /> : <Search className="size-5.5" aria-hidden="true" />}
      </button>

      {abierto && (
        <>
          {/* Alto explícito: el backdrop-filter de la barra hace de contenedor de los `fixed`. */}
          <div className="fixed inset-x-0 top-(--alto-barra) z-40 h-dvh bg-tinta/30" onClick={() => setAbierto(false)} aria-hidden="true" />
          <div
            id="buscador-barra"
            // Elegir una sugerencia o buscar cierra el panel (la navegación la hace el buscador).
            onClick={(e) => (e.target as HTMLElement).closest("a, [role=option]") && setAbierto(false)}
            onSubmit={() => setAbierto(false)}
            className="fixed inset-x-0 top-(--alto-barra) z-50 border-t border-linea bg-crema grano px-5 pt-4 pb-6 shadow-card lg:px-8"
          >
            <div className="mx-auto max-w-2xl">
              <BuscadorPredictivo indice={indice} autoFocus />
            </div>
          </div>
        </>
      )}
    </>
  );
}
