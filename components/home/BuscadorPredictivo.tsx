"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Form from "next/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, MapPin, Search, type LucideIcon } from "lucide-react";
import {
  buscarSugerencias,
  MIN_LETRAS,
  partirCoincidencia,
  type EntradaBusqueda,
} from "@/lib/busqueda";

type Opcion = EntradaBusqueda | { tipo: "todos"; titulo: string; url: string; detalle: string };

const iconos: Record<Opcion["tipo"], LucideIcon> = { evento: CalendarDays, lugar: MapPin, todos: Search };
const estiloIcono: Record<Opcion["tipo"], string> = {
  evento: "bg-bosque-claro text-bosque",
  lugar: "bg-terracota-claro text-terracota-600",
  todos: "bg-bosque text-crema",
};

/**
 * Buscador del hero con búsqueda predictiva (patrón «combobox con listbox» de ARIA 1.2).
 *
 * - Sugiere desde 2 letras, sin distinguir mayúsculas ni tildes, sobre el índice de próximos
 *   eventos y lugares que arma el servidor (la API se llama sólo desde el servidor de Next).
 * - Máximo 6 sugerencias + «Ver todos los resultados» en la agenda; mensaje si no hay nada.
 * - El foco queda siempre en el input; la opción activa se indica con `aria-activedescendant`.
 * - Teclado: ↓/↑ recorren (y abren la lista), Enter abre la opción activa (sin opción activa
 *   busca en la agenda), Escape cierra (con la lista cerrada, borra el texto), Tab cierra.
 * - Sin JS sigue funcionando: es un form GET a /agenda?q=.
 */
export function BuscadorPredictivo({ indice, className = "" }: { indice: EntradaBusqueda[]; className?: string }) {
  const router = useRouter();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const listaRef = useRef<HTMLUListElement>(null);
  const [valor, setValor] = useState("");
  const [abierta, setAbierta] = useState(false);
  const [activa, setActiva] = useState(-1);

  const crudo = valor.trim();
  const { q, items, total } = useMemo(() => buscarSugerencias(indice, valor), [indice, valor]);
  const buscable = q.length >= MIN_LETRAS;

  const opciones: Opcion[] = items.length
    ? [
        ...items,
        {
          tipo: "todos",
          titulo: `Ver todos los resultados de «${crudo}»`,
          url: `/agenda?q=${encodeURIComponent(crudo)}`,
          detalle: "En la agenda",
        },
      ]
    : [];

  const panelVisible = abierta && buscable;
  const listaVisible = panelVisible && opciones.length > 0;
  const idOpcion = (i: number) => `${id}-opcion-${i}`;

  const estado = !buscable
    ? ""
    : items.length === 0
      ? `Sin sugerencias para ${crudo}.`
      : `${items.length} ${items.length === 1 ? "sugerencia" : "sugerencias"}${total > items.length ? ` de ${total}` : ""}. Usá las flechas para elegir.`;

  function marcar(i: number) {
    setActiva(i);
    if (i >= 0) listaRef.current?.querySelector(`#${CSS.escape(idOpcion(i))}`)?.scrollIntoView({ block: "nearest" });
  }

  function cerrar() {
    setAbierta(false);
    setActiva(-1);
  }

  function ir(opcion: Opcion | undefined) {
    if (!opcion) return;
    cerrar();
    router.push(opcion.url);
  }

  function onKeyDown(ev: KeyboardEvent<HTMLInputElement>) {
    const n = opciones.length;
    switch (ev.key) {
      case "ArrowDown":
        ev.preventDefault();
        setAbierta(true);
        if (n) marcar(!listaVisible ? 0 : activa < n - 1 ? activa + 1 : 0);
        break;
      case "ArrowUp":
        ev.preventDefault();
        setAbierta(true);
        if (n) marcar(!listaVisible ? n - 1 : activa > 0 ? activa - 1 : n - 1);
        break;
      case "Enter":
        if (listaVisible && activa >= 0) {
          ev.preventDefault();
          ir(opciones[activa]);
        }
        break; // sin opción activa, el form busca en la agenda
      case "Escape":
        if (panelVisible) {
          ev.preventDefault();
          cerrar();
        } else if (valor) {
          ev.preventDefault();
          setValor("");
        }
        break;
      case "Tab":
        cerrar();
        break;
    }
  }

  return (
    <Form
      ref={formRef}
      action="/agenda"
      role="search"
      id="buscador"
      onBlur={(ev) => {
        if (!formRef.current?.contains(ev.relatedTarget as Node | null)) cerrar();
      }}
      className={`relative z-30 flex w-full items-center rounded-full bg-white py-1.5 pr-1.5 text-tinta shadow-[0_12px_32px_-12px_rgb(28_27_25/0.6)] scroll-mt-20 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-terracota ${className}`}
    >
      <label htmlFor={`${id}-q`} className="sr-only">
        Buscar eventos o lugares
      </label>
      <Search className="ml-4 size-5 shrink-0 text-bosque" aria-hidden="true" />
      <input
        id={`${id}-q`}
        name="q"
        type="search"
        placeholder="Buscar eventos, lugares…"
        autoComplete="off"
        enterKeyHint="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={listaVisible}
        aria-controls={`${id}-lista`}
        aria-activedescendant={listaVisible && activa >= 0 ? idOpcion(activa) : undefined}
        aria-describedby={`${id}-ayuda`}
        value={valor}
        onChange={(ev) => {
          setValor(ev.target.value);
          setAbierta(true);
          setActiva(-1);
        }}
        onFocus={() => {
          // En el celular el buscador está abajo del hero: se sube para que entren las sugerencias.
          if (window.matchMedia("(max-width: 767px)").matches) {
            const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            formRef.current?.scrollIntoView({ block: "start", behavior: suave ? "smooth" : "auto" });
          }
          setAbierta(true);
        }}
        onKeyDown={onKeyDown}
        className="min-h-12 min-w-0 flex-1 bg-transparent px-3 text-base placeholder:text-tinta-suave focus:outline-none [&::-webkit-search-cancel-button]:cursor-pointer"
      />
      <span id={`${id}-ayuda`} className="sr-only">
        Escribí al menos 2 letras para ver sugerencias. Usá las flechas para recorrerlas y Enter para abrir una.
      </span>
      <button
        type="submit"
        aria-label="Buscar"
        className="inline-flex min-h-12 w-12 shrink-0 items-center justify-center gap-2 rounded-full bg-terracota-700 font-semibold text-white transition-colors hover:bg-terracota-800 sm:w-auto sm:px-5"
      >
        <ArrowRight className="size-5 sm:hidden" aria-hidden="true" />
        <span className="hidden sm:inline">Buscar</span>
      </button>

      {/* Panel de sugerencias. El <ul role="listbox"> existe siempre para que aria-controls apunte a algo. */}
      <div
        hidden={!panelVisible}
        className="absolute inset-x-0 top-[calc(100%+0.5rem)] max-h-[min(24rem,60svh)] overflow-y-auto overscroll-contain rounded-[1.25rem] bg-white p-1.5 text-tinta shadow-[0_24px_48px_-16px_rgb(28_27_25/0.55)] motion-safe:animate-sugerencias"
      >
        <ul
          ref={listaRef}
          id={`${id}-lista`}
          role="listbox"
          aria-label="Sugerencias"
          onMouseDown={(ev) => ev.preventDefault() /* que el input no pierda el foco antes del click */}
        >
          {listaVisible &&
            opciones.map((op, i) => {
              const Icono = iconos[op.tipo];
              const partes = op.tipo === "todos" ? null : partirCoincidencia(op.titulo, q);
              return (
                <li
                  key={op.url}
                  id={idOpcion(i)}
                  role="option"
                  aria-selected={i === activa}
                  onClick={() => ir(op)}
                  onMouseMove={() => i !== activa && setActiva(i)}
                  className={`flex cursor-pointer items-center gap-3 rounded-[0.85rem] px-2.5 py-2 aria-selected:bg-crema-200 aria-selected:shadow-[inset_3px_0_0_var(--color-terracota)] ${
                    op.tipo === "todos" ? "mt-1 rounded-t-none border-t border-linea" : ""
                  }`}
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-[0.7rem] ${estiloIcono[op.tipo]}`}>
                    <Icono className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate leading-tight font-semibold">
                      {partes ? (
                        <>
                          {partes[0]}
                          <mark className="bg-transparent text-bosque underline decoration-terracota decoration-2 underline-offset-[3px]">
                            {partes[1]}
                          </mark>
                          {partes[2]}
                        </>
                      ) : (
                        op.titulo
                      )}
                    </span>
                    <span className="truncate text-sm text-tinta-suave">
                      {op.tipo === "evento" ? "Evento · " : ""}
                      {op.detalle}
                    </span>
                  </span>
                </li>
              );
            })}
        </ul>
        {panelVisible && opciones.length === 0 && (
          <p className="px-3.5 py-3 text-[0.95rem] text-tinta-suave">
            No encontramos eventos ni lugares con «{crudo}». Probá con otra palabra o mirá la{" "}
            <Link href="/agenda" className="font-semibold text-bosque underline underline-offset-2">
              agenda completa
            </Link>
            .
          </p>
        )}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {estado}
      </p>
    </Form>
  );
}
