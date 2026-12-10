// Cliente HTTP de bajo nivel. Solo lo usan los módulos de lib/api.

import type { ProblemDetail } from "./types";

/** URL base del backend, incluyendo /api/v1. Se lee en runtime (solo servidor). */
export function apiBaseUrl(): string {
  const url = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";
  return url.replace(/\/+$/, "");
}

/** true si la capa debe devolver datos de prueba en vez de llamar al backend. */
export function usarMocks(): boolean {
  return process.env.USE_MOCKS === "true";
}

/**
 * Error del backend con su ProblemDetail.
 *
 * Ojo: si se lanza dentro de un scope "use cache", Next lo serializa y quien lo
 * atrapa recibe un Error común (se pierde la clase y `status`). Por eso los 404
 * no se lanzan: las funciones públicas devuelven `null` y la página llama a notFound().
 */
export class ApiError extends Error {
  readonly status: number;
  readonly problem: ProblemDetail | null;

  constructor(status: number, problem: ProblemDetail | null, path: string) {
    super(problem?.detail ?? `Error ${status} al consultar ${path}`);
    this.name = "ApiError";
    this.status = status;
    this.problem = problem;
  }
}

type Params = Record<string, string | number | boolean | undefined | null>;

export function construirUrl(path: string, params?: Params): string {
  const url = new URL(apiBaseUrl() + path);
  for (const [clave, valor] of Object.entries(params ?? {})) {
    if (valor === undefined || valor === null || valor === "") continue;
    url.searchParams.set(clave, String(valor));
  }
  return url.toString();
}

async function leerProblem(res: Response): Promise<ProblemDetail | null> {
  try {
    const body = (await res.json()) as Partial<ProblemDetail>;
    if (typeof body?.status === "number" && typeof body?.title === "string") {
      return { detail: body.title, ...body } as ProblemDetail;
    }
  } catch {
    // cuerpo vacío o no-JSON
  }
  return null;
}

/** GET que devuelve el JSON tipado o lanza ApiError. */
export async function apiGet<T>(path: string, params?: Params): Promise<T> {
  const res = await pedir(path, params);
  if (!res.ok) throw new ApiError(res.status, await leerProblem(res), path);
  return (await res.json()) as T;
}

/** Igual que apiGet pero devuelve `null` si el backend responde 404. */
export async function apiGetOrNull<T>(path: string, params?: Params): Promise<T | null> {
  const res = await pedir(path, params);
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiError(res.status, await leerProblem(res), path);
  return (await res.json()) as T;
}

async function pedir(path: string, params?: Params): Promise<Response> {
  const url = construirUrl(path, params);
  try {
    return await fetch(url, { headers: { Accept: "application/json" } });
  } catch (causa) {
    throw new Error(`No se pudo conectar con el backend (${url}). ¿Está levantado? Podés usar USE_MOCKS=true.`, {
      cause: causa,
    });
  }
}
