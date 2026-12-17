"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";
import { urlAgenda, type FiltrosAgenda } from "@/lib/agenda";

const ESPERA_MS = 350;

/**
 * Buscador de la agenda. Filtra mientras escribís (con una pausa corta) y mantiene los
 * demás filtros. Sin JavaScript funciona como un formulario GET común a /agenda.
 * Si se llega con /agenda#buscar (lupa del header), toma el foco.
 */
export function BuscadorAgenda({ filtros }: { filtros: FiltrosAgenda }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pendiente, startTransition] = useTransition();

  const [valor, setValor] = useState(filtros.q);
  // Lo último que mandamos nosotros: cuando vuelve en `filtros.q` no pisamos lo que se sigue escribiendo.
  const [enviado, setEnviado] = useState(filtros.q);
  const [qPrevio, setQPrevio] = useState(filtros.q);
  if (filtros.q !== qPrevio) {
    // La búsqueda cambió desde afuera (p. ej. "Limpiar filtros" o atrás/adelante).
    setQPrevio(filtros.q);
    if (filtros.q !== enviado) setValor(filtros.q);
  }

  useEffect(() => {
    if (window.location.hash === "#buscar") input.current?.focus();
    return () => clearTimeout(espera.current);
  }, []);

  function buscar(texto: string) {
    clearTimeout(espera.current);
    const q = texto.trim();
    if (q === filtros.q) return;
    setEnviado(q);
    startTransition(() => router.replace(urlAgenda({ ...filtros, q, pagina: 1 }), { scroll: false }));
  }

  return (
    <form
      action="/agenda"
      role="search"
      onSubmit={(ev) => {
        ev.preventDefault();
        buscar(valor);
        input.current?.blur(); // cierra el teclado en el celular
      }}
      className="relative max-w-2xl"
    >
      {filtros.cuando && <input type="hidden" name="cuando" value={filtros.cuando} />}
      {filtros.categoria && <input type="hidden" name="categoria" value={filtros.categoria} />}
      {filtros.gratis && <input type="hidden" name="gratis" value="true" />}

      <label htmlFor="buscar" className="sr-only">
        Buscar eventos
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-4.5 size-5 -translate-y-1/2 text-terracota" aria-hidden="true" />
      <input
        ref={input}
        id="buscar"
        name="q"
        type="search"
        value={valor}
        onChange={(ev) => {
          const texto = ev.target.value;
          setValor(texto);
          clearTimeout(espera.current);
          espera.current = setTimeout(() => buscar(texto), ESPERA_MS);
        }}
        placeholder="Buscá un evento o un lugar"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        className="min-h-14 w-full rounded-full border-[1.5px] border-linea bg-white py-3 pr-12 pl-12 text-[1.05rem] shadow-card placeholder:text-tinta-suave focus:border-bosque focus:shadow-[0_0_0_3px_var(--color-bosque-claro)] focus:outline-none"
      />
      {pendiente && (
        <LoaderCircle
          className="absolute top-1/2 right-4.5 size-5 -translate-y-1/2 animate-spin text-bosque motion-reduce:animate-none"
          aria-label="Buscando"
        />
      )}
    </form>
  );
}

/** Mismo lugar que el buscador mientras se leen los filtros de la URL. */
export function BuscadorAgendaEsqueleto() {
  return <div aria-hidden="true" className="min-h-14 max-w-2xl rounded-full border-[1.5px] border-linea bg-white shadow-card" />;
}
