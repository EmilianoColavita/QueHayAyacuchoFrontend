"use client";

// Campo "Lugar" de "Publicá tu evento", aislado del resto del formulario: el back recibe el
// lugar como un Place de Google Maps (o null = "Lugar a confirmar"). Si se cambia la forma de
// elegir el lugar, alcanza con reemplazar este componente.
//
// - Con NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: buscador con autocompletado de Google Places
//   (combobox ARIA 1.2) y un check "Todavía no está definido".
// - Sin clave (o si Google no carga): aviso y se manda lugar = null.

import { useEffect, useId, useRef, useState } from "react";
import { Info, Loader2, MapPin, X } from "lucide-react";
import {
  CLAVE_GOOGLE_MAPS,
  cargarPlaces,
  crearSesionPlaces,
  esErrorDeClave,
  escucharFalloDeClave,
  type SugerenciaLugar,
} from "@/lib/google-places";
import type { EstadoLugar } from "@/lib/propuesta";
import { CajaCheck, CLASE_INPUT, CLASE_INPUT_ERROR, MensajeError } from "./Campos";

const MIN_LETRAS = 2;
const ESPERA_MS = 250;

type Sesion = ReturnType<typeof crearSesionPlaces>;

interface CampoLugarProps {
  estado: EstadoLugar;
  onChange: (estado: EstadoLugar) => void;
  /** Avisa si el buscador está disponible: si no, el lugar deja de ser obligatorio. */
  onDisponible: (disponible: boolean) => void;
  error?: string;
  deshabilitado?: boolean;
}

export function CampoLugar({ estado, onChange, onDisponible, error, deshabilitado }: CampoLugarProps) {
  const [fallo, setFallo] = useState(!CLAVE_GOOGLE_MAPS);
  const disponible = !fallo;

  // Avisar al formulario si el buscador se puede usar.
  useEffect(() => {
    onDisponible(disponible);
  }, [disponible, onDisponible]);

  // Si Google rechaza la clave, se pasa a "Lugar a confirmar" en vez de dejar un buscador roto.
  useEffect(
    () =>
      escucharFalloDeClave(() => {
        setFallo(true);
        onChange({ tipo: "vacio" });
      }),
    [onChange],
  );

  if (!disponible) return <LugarSinBuscador />;

  return (
    <div className="flex flex-col gap-3">
      {estado.tipo === "elegido" ? (
        <LugarElegido
          nombre={estado.lugar.nombre}
          direccion={estado.lugar.direccion}
          onCambiar={() => {
            onChange({ tipo: "vacio" });
            enfocarLugar();
          }}
          deshabilitado={deshabilitado}
        />
      ) : (
        <BuscadorLugar
          error={error}
          deshabilitado={deshabilitado || estado.tipo === "sin-definir"}
          onElegir={(lugar) => {
            onChange({ tipo: "elegido", lugar });
            enfocarLugar(); // el buscador se reemplaza por la tarjeta del lugar: el foco va a "Cambiar"
          }}
          onFallo={() => {
            setFallo(true);
            onChange({ tipo: "vacio" });
          }}
        />
      )}

      {estado.tipo !== "elegido" && (
        <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2.5 self-start font-semibold text-bosque">
          <input
            type="checkbox"
            className="peer absolute size-5 opacity-0"
            checked={estado.tipo === "sin-definir"}
            disabled={deshabilitado}
            onChange={(e) => onChange({ tipo: e.target.checked ? "sin-definir" : "vacio" })}
          />
          <CajaCheck />
          <span>
            Todavía no está definido <span className="text-sm font-normal text-tinta-suave">(sale como «Lugar a confirmar»)</span>
          </span>
        </label>
      )}
    </div>
  );
}

/** El elemento con id "lugar" cambia (buscador ↔ botón "Cambiar"): se enfoca cuando ya está en pantalla. */
function enfocarLugar() {
  requestAnimationFrame(() => document.getElementById("lugar")?.focus());
}

function LugarSinBuscador() {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-semibold text-bosque" id="lugar">
        Lugar
      </p>
      <p className="flex items-start gap-2.5 rounded-2xl bg-crema-200 px-4 py-3.5 text-[0.95rem] text-bosque">
        <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <span>
          Por ahora no podés buscar el lugar acá: tu evento sale como <strong>«Lugar a confirmar»</strong> y lo
          completamos cuando lo revisemos. Si ya sabés dónde es, contalo en la descripción.
        </span>
      </p>
    </div>
  );
}

function LugarElegido({
  nombre,
  direccion,
  onCambiar,
  deshabilitado,
}: {
  nombre: string;
  direccion: string | null;
  onCambiar: () => void;
  deshabilitado?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="font-semibold text-bosque" id="lugar-etiqueta">
        Lugar
      </p>
      <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-bosque bg-bosque-claro/60 px-4 py-3">
        <MapPin className="size-5 shrink-0 text-terracota" aria-hidden="true" />
        <p className="min-w-0 flex-1 leading-snug" aria-live="polite">
          <strong className="block text-bosque">{nombre}</strong>
          {direccion && <span className="block text-sm text-tinta-suave">{direccion}</span>}
        </p>
        <button
          type="button"
          id="lugar"
          onClick={onCambiar}
          disabled={deshabilitado}
          aria-label={`Cambiar el lugar (${nombre})`}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full px-3 font-semibold text-bosque transition-colors hover:bg-white disabled:opacity-60"
        >
          <X className="size-4" aria-hidden="true" />
          Cambiar
        </button>
      </div>
    </div>
  );
}

function BuscadorLugar({
  error,
  deshabilitado,
  onElegir,
  onFallo,
}: {
  error?: string;
  deshabilitado?: boolean;
  onElegir: (lugar: Extract<EstadoLugar, { tipo: "elegido" }>["lugar"]) => void;
  onFallo: () => void;
}) {
  const id = useId();
  const idLista = `${id}-lista`;
  const idOpcion = (i: number) => `${id}-op-${i}`;
  const [texto, setTexto] = useState("");
  const [sugerencias, setSugerencias] = useState<SugerenciaLugar[]>([]);
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(-1);
  const [buscando, setBuscando] = useState(false);
  const [aviso, setAviso] = useState("");
  const sesion = useRef<Sesion | null>(null);
  const pedido = useRef(0);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  async function obtenerSesion(): Promise<Sesion | null> {
    if (sesion.current) return sesion.current;
    try {
      sesion.current = crearSesionPlaces(await cargarPlaces());
      return sesion.current;
    } catch (e) {
      console.error("No se pudo cargar Google Places", e);
      onFallo();
      return null;
    }
  }

  function buscar(valor: string) {
    setTexto(valor);
    setActiva(-1);
    if (temporizador.current) clearTimeout(temporizador.current);
    const consulta = valor.trim();
    if (consulta.length < MIN_LETRAS) {
      pedido.current++;
      setSugerencias([]);
      setAbierto(false);
      setBuscando(false);
      setAviso("");
      return;
    }
    setBuscando(true);
    temporizador.current = setTimeout(async () => {
      const n = ++pedido.current;
      const s = await obtenerSesion();
      if (!s) return;
      try {
        const res = await s.buscar(consulta);
        if (n !== pedido.current) return; // llegó una respuesta vieja
        setSugerencias(res);
        setAbierto(true);
        setAviso(
          res.length === 0
            ? "No encontramos lugares con ese nombre."
            : `${res.length} ${res.length === 1 ? "lugar encontrado" : "lugares encontrados"}. Usá las flechas para elegir.`,
        );
      } catch (e) {
        console.error("Falló la búsqueda de Google Places", e);
        if (esErrorDeClave(e)) return onFallo();
        if (n === pedido.current) {
          setSugerencias([]);
          setAbierto(true);
          setAviso("No pudimos buscar lugares en este momento. Probá de nuevo o marcá «Todavía no está definido».");
        }
      } finally {
        if (n === pedido.current) setBuscando(false);
      }
    }, ESPERA_MS);
  }

  async function elegir(s: SugerenciaLugar) {
    setAbierto(false);
    setBuscando(true);
    try {
      onElegir(await s.elegir());
    } catch (e) {
      console.error("No se pudo obtener el detalle del lugar", e);
      setAviso("No pudimos traer los datos de ese lugar. Probá elegirlo de nuevo.");
      setAbierto(true);
    } finally {
      setBuscando(false);
    }
  }

  function teclado(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!sugerencias.length) return;
      e.preventDefault();
      setAbierto(true);
      const paso = e.key === "ArrowDown" ? 1 : -1;
      setActiva((a) => (a + paso + sugerencias.length) % sugerencias.length);
    } else if (e.key === "Enter") {
      const s = abierto ? sugerencias[activa] : undefined;
      if (s) {
        e.preventDefault();
        void elegir(s);
      } else if (abierto) {
        e.preventDefault(); // no enviar el formulario a medio elegir el lugar
      }
    } else if (e.key === "Escape" && abierto) {
      e.preventDefault();
      setAbierto(false);
      setActiva(-1);
    }
  }

  const mostrarLista = abierto && !deshabilitado;
  const idError = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="lugar" className={`font-semibold ${error ? "text-red-700" : "text-bosque"}`}>
        Lugar <span aria-hidden="true" className="text-terracota">*</span>
      </label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-terracota" aria-hidden="true" />
        <input
          id="lugar"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={mostrarLista}
          aria-controls={idLista}
          aria-activedescendant={mostrarLista && activa >= 0 ? idOpcion(activa) : undefined}
          aria-describedby={`${id}-ayuda${error ? ` ${idError}` : ""}`}
          aria-invalid={error ? true : undefined}
          autoComplete="off"
          spellCheck={false}
          maxLength={150}
          placeholder={deshabilitado ? "Lugar a confirmar" : "Buscá el lugar: Teatro Español, Club Atlético…"}
          disabled={deshabilitado}
          value={deshabilitado ? "" : texto}
          onChange={(e) => buscar(e.target.value)}
          onFocus={() => void obtenerSesion()}
          onKeyDown={teclado}
          onBlur={() => setTimeout(() => setAbierto(false), 150)}
          className={`${CLASE_INPUT} pr-10 pl-10 ${error ? CLASE_INPUT_ERROR : ""}`}
        />
        {buscando && (
          <Loader2 className="absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 animate-spin text-tinta-suave motion-reduce:animate-none" aria-hidden="true" />
        )}
        <ul
          id={idLista}
          role="listbox"
          aria-label="Lugares encontrados"
          hidden={!mostrarLista}
          className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-80 overflow-auto rounded-2xl border border-linea bg-white py-1.5 shadow-card-hover"
        >
          {sugerencias.map((s, i) => (
            <li
              key={s.placeId}
              id={idOpcion(i)}
              role="option"
              aria-selected={i === activa}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void elegir(s)}
              onMouseEnter={() => setActiva(i)}
              className={`flex cursor-pointer items-start gap-2.5 px-4 py-2.5 ${i === activa ? "bg-crema-200" : ""}`}
            >
              <MapPin className="mt-0.5 size-4 shrink-0 text-terracota" aria-hidden="true" />
              <span className="min-w-0 leading-snug">
                <span className="block font-semibold text-tinta">{s.principal}</span>
                {s.secundario && <span className="block text-sm text-tinta-suave">{s.secundario}</span>}
              </span>
            </li>
          ))}
          {sugerencias.length === 0 && <li className="px-4 py-2.5 text-sm text-tinta-suave">{aviso}</li>}
        </ul>
      </div>
      <p id={`${id}-ayuda`} className="text-sm text-tinta-suave">
        Escribí el nombre o la dirección y elegilo de la lista.
      </p>
      <MensajeError id={idError} mensaje={error} />
      <p className="sr-only" role="status">
        {abierto ? aviso : ""}
      </p>
    </div>
  );
}

