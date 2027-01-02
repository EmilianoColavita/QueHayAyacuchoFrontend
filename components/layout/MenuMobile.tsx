"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { navegacion } from "@/lib/site";

/** Botón hamburguesa + panel desplegable. Solo visible en mobile. */
export function MenuMobile() {
  const [abierto, setAbierto] = useState(false);

  // Cerrar con Escape y bloquear el scroll del fondo mientras está abierto. Con el menú abierto la
  // barra superior va entera y sólida (en el Home deja de ser el panel con ola): data-menu-abierto.
  useEffect(() => {
    if (!abierto) return;
    const barra = document.getElementById("barra");
    barra?.setAttribute("data-menu-abierto", "");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      barra?.removeAttribute("data-menu-abierto");
    };
  }, [abierto]);

  const cerrar = () => setAbierto(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-controls="menu-mobile"
        aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
        data-boton-menu
        className="grid size-11 place-items-center rounded-full text-bosque transition-colors hover:bg-crema-200"
      >
        {abierto ? <X className="size-6" /> : <Menu className="size-6" />}
      </button>

      {abierto && (
        <>
          <div className="fixed inset-0 top-(--alto-barra) z-40 bg-tinta/30" onClick={cerrar} aria-hidden="true" />
          <nav
            id="menu-mobile"
            aria-label="Menú principal"
            className="fixed inset-x-0 top-(--alto-barra) z-50 border-t border-linea bg-crema grano px-5 pt-4 pb-8 shadow-card"
          >
            <ul className="flex flex-col">
              {navegacion.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={cerrar}
                    className="font-display block border-b border-linea py-4 text-2xl font-semibold text-bosque"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/publicar"
              onClick={cerrar}
              className="mt-6 flex h-12 items-center justify-center rounded-full bg-terracota-700 font-semibold text-white transition-colors hover:bg-terracota-800"
            >
              Sumá tu evento gratis
            </Link>
            <Link
              href="/anunciar"
              onClick={cerrar}
              className="mt-3 flex h-12 items-center justify-center rounded-full border-[1.5px] border-bosque font-semibold text-bosque transition-colors hover:bg-bosque hover:text-crema"
            >
              Anunciá tu comercio
            </Link>
          </nav>
        </>
      )}
    </div>
  );
}
