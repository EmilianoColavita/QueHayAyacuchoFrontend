// Búsqueda de lugares con Google Places (API nueva) para "Publicá tu evento".
// Solo navegador. El script de Google Maps se carga recién cuando hace falta (al enfocar el
// buscador), así no pesa en el resto del sitio.
//
// Requiere NEXT_PUBLIC_GOOGLE_MAPS_API_KEY con "Maps JavaScript API" y "Places API (New)"
// habilitadas, restringida por referrer HTTP al dominio del sitio (ver README).

import type { LugarPropuesto } from "@/lib/api/types";

/** Centro de Ayacucho (provincia de Buenos Aires), para priorizar resultados cercanos. */
const AYACUCHO = { lat: -37.1508, lng: -58.4887 };
const RADIO_METROS = 30_000;

export const CLAVE_GOOGLE_MAPS = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export interface SugerenciaLugar {
  placeId: string;
  principal: string;
  secundario: string;
  /** Para pedir los datos completos del lugar al elegirlo. */
  elegir: () => Promise<LugarPropuesto>;
}

// ── Tipos mínimos de la API de Google (para no sumar @types/google.maps) ─────

interface TextoGoogle {
  text: string;
}
interface PlaceGoogle {
  id: string;
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: { lat(): number; lng(): number } | null;
  googleMapsURI?: string | null;
  fetchFields(opciones: { fields: string[] }): Promise<unknown>;
}
interface PrediccionGoogle {
  placeId: string;
  text: TextoGoogle;
  mainText?: TextoGoogle | null;
  secondaryText?: TextoGoogle | null;
  toPlace(): PlaceGoogle;
}
interface LibreriaPlaces {
  AutocompleteSessionToken: new () => object;
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions(pedido: Record<string, unknown>): Promise<{
      suggestions: { placePrediction?: PrediccionGoogle | null }[];
    }>;
  };
}
interface VentanaConGoogle {
  google?: { maps?: { importLibrary?: (nombre: string) => Promise<unknown> } };
  __qhGoogleMapsListo?: () => void;
  gm_authFailure?: () => void;
}

// ── Carga del script ────────────────────────────────────────────────────────

let carga: Promise<LibreriaPlaces> | null = null;
const alFallarClave = new Set<() => void>();
let claveRechazada = false;

/**
 * Avisa si Google rechaza la clave (inválida, sin permiso para el dominio o sin facturación).
 * Puede pasar después de cargar el script, en la primera búsqueda. Devuelve la desuscripción.
 */
export function escucharFalloDeClave(cb: () => void): () => void {
  if (claveRechazada) cb();
  alFallarClave.add(cb);
  return () => alFallarClave.delete(cb);
}

function rechazarClave() {
  claveRechazada = true;
  alFallarClave.forEach((cb) => cb());
}

/** true si el error de una búsqueda es por la clave o los permisos del proyecto de Google. */
export function esErrorDeClave(e: unknown): boolean {
  const mensaje = e instanceof Error ? e.message : String((e as { message?: unknown })?.message ?? e);
  return /api key|apikey|not authorized|request_denied|permission_denied|billing|referer|referrer/i.test(mensaje);
}

/** Carga Google Maps una sola vez y devuelve la librería de Places. Rechaza si la clave falla. */
export function cargarPlaces(): Promise<LibreriaPlaces> {
  if (!CLAVE_GOOGLE_MAPS) return Promise.reject(new Error("Falta NEXT_PUBLIC_GOOGLE_MAPS_API_KEY"));
  carga ??= new Promise<LibreriaPlaces>((resolver, rechazar) => {
    const w = window as unknown as VentanaConGoogle;
    const listo = () => {
      const importar = w.google?.maps?.importLibrary;
      if (!importar) return rechazar(new Error("Google Maps no expuso importLibrary"));
      importar("places").then((lib) => resolver(lib as LibreriaPlaces), rechazar);
    };
    if (w.google?.maps?.importLibrary) return listo();

    w.__qhGoogleMapsListo = listo;
    // Google llama a esto si la clave es inválida o no tiene permiso para este dominio.
    w.gm_authFailure = () => {
      rechazarClave();
      rechazar(new Error("Google Maps rechazó la clave"));
    };
    const params = new URLSearchParams({
      key: CLAVE_GOOGLE_MAPS,
      v: "weekly",
      loading: "async",
      language: "es",
      region: "AR",
      callback: "__qhGoogleMapsListo",
    });
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => rechazar(new Error("No se pudo cargar Google Maps"));
    document.head.appendChild(script);
  }).catch((e: unknown) => {
    carga = null; // permite reintentar más tarde
    throw e;
  });
  return carga;
}

/** El back exige https:// y hasta 500 caracteres; si no cumple, se manda sin link. */
const urlMapsValida = (url: string | null | undefined) =>
  url && url.startsWith("https://") && url.length <= 500 ? url : null;

// ── Búsqueda ────────────────────────────────────────────────────────────────

/**
 * Sesión de autocompletado: Google cobra por sesión (las búsquedas + el detalle del lugar
 * elegido), así que se usa un token por cada vez que se elige un lugar.
 */
export function crearSesionPlaces(lib: LibreriaPlaces) {
  let token = new lib.AutocompleteSessionToken();

  async function buscar(texto: string): Promise<SugerenciaLugar[]> {
    const { suggestions } = await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input: texto,
      sessionToken: token,
      locationBias: { center: AYACUCHO, radius: RADIO_METROS },
      includedRegionCodes: ["ar"],
      language: "es",
      region: "ar",
    });
    return suggestions.flatMap(({ placePrediction: p }) =>
      p
        ? [
            {
              placeId: p.placeId,
              principal: p.mainText?.text ?? p.text.text,
              secundario: p.secondaryText?.text ?? "",
              elegir: async () => {
                const place = p.toPlace();
                await place.fetchFields({ fields: ["id", "displayName", "formattedAddress", "location", "googleMapsURI"] });
                token = new lib.AutocompleteSessionToken();
                return {
                  googlePlaceId: place.id,
                  nombre: (place.displayName || p.mainText?.text || p.text.text).slice(0, 150),
                  direccion: place.formattedAddress?.slice(0, 255) ?? null,
                  latitud: place.location?.lat() ?? null,
                  longitud: place.location?.lng() ?? null,
                  googleMapsUrl: urlMapsValida(place.googleMapsURI),
                };
              },
            },
          ]
        : [],
    );
  }

  return { buscar };
}
