// Piezas visuales del formulario "Publicá tu evento" (sin estado).

import type { ReactNode } from "react";
import { AlertCircle, Check } from "lucide-react";

export const CLASE_INPUT =
  "min-h-12 w-full rounded-xl border-[1.5px] border-linea bg-white px-3.5 py-2.5 text-base text-tinta placeholder:text-tinta-suave/70 focus:border-bosque focus:ring-3 focus:ring-bosque-claro focus:outline-none disabled:cursor-not-allowed disabled:bg-crema-200 disabled:text-tinta-suave";
export const CLASE_INPUT_ERROR = "border-red-700 focus:border-red-700 focus:ring-red-100";

/** Atributos de accesibilidad de un input: id, descripción (ayuda + error) y aria-invalid. */
export function ariaCampo(id: string, { ayuda, error }: { ayuda?: boolean; error?: string }) {
  const describe = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    id,
    name: id,
    "aria-describedby": describe || undefined,
    "aria-invalid": error ? true : undefined,
  } as const;
}

export function MensajeError({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p id={id} className="flex items-start gap-1.5 text-sm font-medium text-red-700">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {mensaje}
    </p>
  );
}

/** Rótulo, input, ayuda y error de un campo. El input recibe sus atributos con `ariaCampo`. */
export function Campo({
  id,
  etiqueta,
  obligatorio,
  opcional,
  ayuda,
  error,
  extra,
  children,
}: {
  id: string;
  etiqueta: string;
  obligatorio?: boolean;
  opcional?: boolean;
  ayuda?: ReactNode;
  error?: string;
  /** Algo a la derecha del rótulo (p. ej. un contador). */
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className={`font-semibold ${error ? "text-red-700" : "text-bosque"}`}>
          {etiqueta}
          {obligatorio && (
            <span aria-hidden="true" className="text-terracota">
              {" "}
              *
            </span>
          )}
          {opcional && <span className="text-sm font-normal text-tinta-suave"> (opcional)</span>}
        </label>
        {extra}
      </div>
      {children}
      {ayuda && (
        <p id={`${id}-ayuda`} className="flex items-center gap-1.5 text-sm text-tinta-suave">
          {ayuda}
        </p>
      )}
      <MensajeError id={`${id}-error`} mensaje={error} />
    </div>
  );
}

/** Casilla visual de los checkbox (el input real va antes, oculto y con la clase `peer`). */
export function CajaCheck() {
  return (
    <span
      aria-hidden="true"
      className="grid size-5.5 shrink-0 place-items-center rounded-md border-[1.5px] border-linea bg-white text-white transition-colors peer-checked:border-bosque peer-checked:bg-bosque peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracota peer-disabled:opacity-60 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
    >
      <Check className="size-4" strokeWidth={3} />
    </span>
  );
}

/** Bloque numerado del formulario ("1 El evento", "2 Cuándo"…). */
export function Paso({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-4.5 rounded-card bg-white px-4 pt-5 pb-6 shadow-card sm:px-7 sm:pt-6.5 sm:pb-7">
      <legend className="float-left mb-0.5 flex w-full items-center gap-3 font-display text-2xl font-bold text-bosque [&+*]:clear-both">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-terracota-claro text-lg text-terracota-600 italic"
        >
          {numero}
        </span>
        {titulo}
      </legend>
      {children}
    </fieldset>
  );
}
