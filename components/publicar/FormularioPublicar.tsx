"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Hourglass,
  ImagePlus,
  Lock,
  Mail,
  PartyPopper,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { publicarEvento } from "@/app/publicar/actions";
import { diaISO } from "@/lib/fechas";
import {
  formatearPeso,
  leerPrecio,
  MAX_DESCRIPCION,
  MAX_NOMBRE,
  MAX_TITULO,
  normalizarInstagram,
  rangoPropuesta,
  ROTULOS,
  TIPOS_IMAGEN,
  validarImagen,
  validarPropuesta,
  VALORES_INICIALES,
  type CampoPropuesta,
  type Errores,
  type EstadoLugar,
  type ValoresPropuesta,
} from "@/lib/propuesta";
import type { Categoria } from "@/lib/api/types";
import { urlWhatsappEquipo } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { ariaCampo, CajaCheck, Campo, CLASE_INPUT, CLASE_INPUT_ERROR, MensajeError, Paso } from "./Campos";
import { CampoLugar } from "./CampoLugar";
import { VistaPrevia, type DatosPrevia } from "./VistaPrevia";

type Imagen = { archivo: File; url: string };

// "Hoy" en hora de Ayacucho, solo en el navegador (en el prerender queda vacío).
const sinSuscripcion = () => () => {};
const hoyEnNavegador = () => diaISO(new Date());
const hoyEnServidor = () => "";

/** Formulario público "Publicá tu evento" (diseño: maqueta/borradores/v2/publicar.html). */
export function FormularioPublicar({ categorias }: { categorias: Categoria[] }) {
  const [valores, setValores] = useState<ValoresPropuesta>(VALORES_INICIALES);
  const [lugar, setLugar] = useState<EstadoLugar>({ tipo: "vacio" });
  const [lugarDisponible, setLugarDisponible] = useState(false);
  const [imagen, setImagen] = useState<Imagen | null>(null);
  const [errores, setErrores] = useState<Errores>({});
  const [mostrarResumen, setMostrarResumen] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [exito, setExito] = useState(false);
  const [enviando, iniciarEnvio] = useTransition();
  const hoy = useSyncExternalStore(sinSuscripcion, hoyEnNavegador, hoyEnServidor);
  const resumenRef = useRef<HTMLDivElement>(null);
  const exitoRef = useRef<HTMLHeadingElement>(null);
  const inputImagen = useRef<HTMLInputElement>(null);
  const [arrastrando, setArrastrando] = useState(false);

  const slugs = categorias.map((c) => c.slug);
  const validar = (v: ValoresPropuesta, l: EstadoLugar) =>
    validarPropuesta(v, l, { ahora: new Date(), lugarObligatorio: lugarDisponible, categorias: slugs });

  // Liberar la URL local de la imagen al cambiarla o al salir.
  useEffect(() => () => {
    if (imagen) URL.revokeObjectURL(imagen.url);
  }, [imagen]);

  useEffect(() => {
    if (exito) {
      window.scrollTo(0, 0);
      exitoRef.current?.focus({ preventScroll: true });
    }
  }, [exito]);

  /** Al corregir un campo que tenía error, se revalida solo ese campo. */
  function revalidar(campos: CampoPropuesta[], v: ValoresPropuesta, l: EstadoLugar) {
    if (!campos.some((c) => errores[c])) return;
    const nuevos = validar(v, l);
    setErrores((prev) => {
      const r = { ...prev };
      for (const c of campos) {
        if (prev[c] === undefined) continue;
        if (nuevos[c]) r[c] = nuevos[c];
        else delete r[c];
      }
      return r;
    });
  }

  function cambiar<K extends keyof ValoresPropuesta>(campo: K, valor: ValoresPropuesta[K]) {
    const v = { ...valores, [campo]: valor };
    if (campo === "horaAConfirmar" && valor) {
      v.horaInicio = "";
      v.horaFin = "";
      v.fechaFin = "";
    }
    if (campo === "gratis" && valor) v.precio = "";
    setValores(v);
    // Las fechas dependen entre sí: se revalidan juntas.
    const fechas: CampoPropuesta[] = ["fechaInicio", "horaInicio", "fechaFin", "horaFin"];
    const relacionados: CampoPropuesta[] = (fechas as string[]).includes(campo) || campo === "horaAConfirmar"
      ? fechas
      : campo === "gratis"
        ? ["precio"]
        : campo === "instagram"
          ? ["instagram", "organizador"]
          : [campo];
    if (campo === "horaAConfirmar" || campo === "gratis") {
      // Los campos que se deshabilitan pierden su error.
      setErrores((prev) => {
        const r = { ...prev };
        if (campo === "gratis" && valor) delete r.precio;
        if (campo === "horaAConfirmar" && valor) {
          delete r.horaInicio;
          delete r.horaFin;
          delete r.fechaFin;
        }
        return r;
      });
    }
    revalidar(relacionados, v, lugar);
  }

  const cambiarLugar = useCallback((l: EstadoLugar) => {
    setLugar(l);
    // Cualquier cambio en el lugar (elegirlo, marcar "no definido" o perder el buscador) limpia su error.
    setErrores(({ lugar: _quitar, ...resto }) => resto);
  }, []);
  const avisarDisponible = useCallback((d: boolean) => setLugarDisponible(d), []);

  // ── Imagen ──
  function usarArchivo(archivo: File | undefined) {
    if (!archivo) return;
    const error = validarImagen(archivo);
    if (error) {
      quitarImagen();
      setErrores((prev) => ({ ...prev, imagen: error }));
      return;
    }
    setErrores(({ imagen: _quitar, ...resto }) => resto);
    setImagen({ archivo, url: URL.createObjectURL(archivo) });
  }
  function quitarImagen() {
    setImagen(null);
    if (inputImagen.current) inputImagen.current.value = "";
  }

  // ── Envío ──
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const v = { ...valores, instagram: normalizarInstagram(valores.instagram) };
    setValores(v);
    setErrorGeneral(null);
    const err = validar(v, lugar);
    if (errores.imagen) err.imagen = errores.imagen;
    if (mostrarErrores(err)) return;

    const datos = new FormData();
    datos.append("valores", JSON.stringify(v));
    datos.append("lugar", JSON.stringify(lugar));
    if (imagen) datos.append("imagen", imagen.archivo);

    iniciarEnvio(async () => {
      try {
        const r = await publicarEvento(datos);
        if (r.ok) {
          setExito(true);
          return;
        }
        const conCampos = mostrarErrores(r.errores);
        if (!conCampos) {
          setErrorGeneral(r.mensaje);
          requestAnimationFrame(() => resumenRef.current?.focus());
        }
      } catch (causa) {
        console.error(causa);
        setErrorGeneral("No pudimos enviar tu evento. Revisá tu conexión y probá de nuevo.");
        requestAnimationFrame(() => resumenRef.current?.focus());
      }
    });
  }

  /** Pinta los errores y lleva el foco al primero. Devuelve true si había alguno. */
  function mostrarErrores(err: Errores): boolean {
    setErrores(err);
    const campos = ordenados(err);
    setMostrarResumen(campos.length > 0);
    if (!campos.length) return false;
    requestAnimationFrame(() => {
      resumenRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      enfocar(campos[0]!, true);
    });
    return true;
  }

  function vaciar() {
    setValores(VALORES_INICIALES);
    setLugar({ tipo: "vacio" });
    quitarImagen();
    setErrores({});
    setMostrarResumen(false);
    setErrorGeneral(null);
    setExito(false);
    requestAnimationFrame(() => document.getElementById("titulo")?.focus());
  }

  // ── Vista previa ──
  const rango = rangoPropuesta(valores);
  const precio = !valores.gratis && valores.precio ? leerPrecio(valores.precio) : null;
  const previa: DatosPrevia = {
    titulo: valores.titulo,
    rango,
    horaAConfirmar: valores.horaAConfirmar,
    lugar: lugar.tipo === "elegido" ? lugar.lugar.nombre : null,
    categoria: categorias.find((c) => c.slug === valores.categoria)?.nombre ?? null,
    organizador: valores.organizador.trim() || null,
    precio: precio && "valor" in precio ? precio.valor : null,
    gratis: valores.gratis,
    imagenUrl: imagen?.url ?? null,
  };

  if (exito) return <Exito titulo={exitoRef} onOtro={vaciar} />;

  const camposConError = mostrarResumen ? ordenados(errores) : [];
  const claseInput = (campo: CampoPropuesta) => `${CLASE_INPUT} ${errores[campo] ? CLASE_INPUT_ERROR : ""}`;

  return (
    <>
      <Cabecera />

      <div className="mx-auto grid max-w-7xl gap-8 px-5 pt-7 pb-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-12 lg:px-8 lg:pt-11 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-16">
        <form onSubmit={enviar} noValidate className="flex min-w-0 flex-col gap-5" aria-describedby="nota-obligatorios">
          <p id="nota-obligatorios" className="text-sm text-tinta-suave">
            Los campos con <span className="text-terracota">*</span> son obligatorios.
          </p>

          <div
            ref={resumenRef}
            tabIndex={-1}
            role="alert"
            className="scroll-mt-28 empty:hidden focus:outline-2 focus:outline-offset-2 focus:outline-red-700"
          >
            {(camposConError.length > 0 || errorGeneral) && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-red-50 px-4 py-3.5 text-red-700">
                <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  {camposConError.length > 0 ? (
                    <>
                      <p className="text-[1.05rem] font-bold">
                        Hay {camposConError.length === 1 ? "un dato" : `${camposConError.length} datos`} para corregir
                      </p>
                      <ul className="mt-2 grid list-disc gap-1 pl-4.5">
                        {camposConError.map((c) => (
                          <li key={c}>
                            <a
                              href={`#${c}`}
                              onClick={(e) => {
                                e.preventDefault();
                                enfocar(c);
                              }}
                              className="font-bold underline underline-offset-3"
                            >
                              {ROTULOS[c as keyof typeof ROTULOS]}
                            </a>
                            : {errores[c]}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="font-semibold">{errorGeneral}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <fieldset disabled={enviando} className={`flex min-w-0 flex-col gap-5 transition-opacity ${enviando ? "opacity-60" : ""}`}>
            {/* 1. El evento */}
            <Paso numero={1} titulo="El evento">
              <Campo id="titulo" etiqueta="Título" obligatorio error={errores.titulo}>
                <input
                  {...ariaCampo("titulo", { error: errores.titulo })}
                  type="text"
                  required
                  maxLength={MAX_TITULO}
                  autoComplete="off"
                  placeholder="Ej.: Peña folklórica en La Estación"
                  value={valores.titulo}
                  onChange={(e) => cambiar("titulo", e.target.value)}
                  className={claseInput("titulo")}
                />
              </Campo>

              <Campo id="categoria" etiqueta="Categoría" obligatorio error={errores.categoria}>
                <select
                  {...ariaCampo("categoria", { error: errores.categoria })}
                  required
                  value={valores.categoria}
                  onChange={(e) => cambiar("categoria", e.target.value)}
                  className={claseInput("categoria")}
                >
                  <option value="">Elegí una categoría</option>
                  {categorias.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </Campo>

              <Campo
                id="descripcion"
                etiqueta="Descripción"
                opcional
                error={errores.descripcion}
                extra={
                  <span
                    id="descripcion-contador"
                    className={`text-xs tabular-nums ${valores.descripcion.length > MAX_DESCRIPCION * 0.9 ? "font-semibold text-terracota-700" : "text-tinta-suave"}`}
                  >
                    {valores.descripcion.length} / {MAX_DESCRIPCION}
                  </span>
                }
              >
                <textarea
                  {...ariaCampo("descripcion", { error: errores.descripcion })}
                  aria-describedby={`descripcion-contador${errores.descripcion ? " descripcion-error" : ""}`}
                  maxLength={MAX_DESCRIPCION}
                  rows={5}
                  placeholder="Contá de qué se trata, quiénes tocan o actúan, si hay que llevar algo…"
                  value={valores.descripcion}
                  onChange={(e) => cambiar("descripcion", e.target.value)}
                  className={`${claseInput("descripcion")} min-h-32 resize-y`}
                />
              </Campo>

              {/* Imagen con vista previa y arrastrar y soltar */}
              <div className="flex min-w-0 flex-col gap-1.5">
                <span id="imagen-etiqueta" className={`font-semibold ${errores.imagen ? "text-red-700" : "text-bosque"}`}>
                  Imagen <span className="text-sm font-normal text-tinta-suave">(opcional)</span>
                </span>
                <label
                  htmlFor="imagen"
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setArrastrando(true);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragLeave={() => setArrastrando(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setArrastrando(false);
                    if (!enviando) usarArchivo(e.dataTransfer.files[0]);
                  }}
                  className={`relative block cursor-pointer overflow-hidden rounded-card border-2 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-terracota ${
                    errores.imagen
                      ? "border-dashed border-red-700 bg-red-50"
                      : imagen
                        ? "border-solid border-bosque-claro"
                        : arrastrando
                          ? "border-dashed border-terracota bg-terracota-claro"
                          : "border-dashed border-linea bg-crema hover:border-terracota hover:bg-terracota-claro"
                  }`}
                >
                  <input
                    ref={inputImagen}
                    id="imagen"
                    name="imagen"
                    type="file"
                    accept={TIPOS_IMAGEN.join(",")}
                    className="sr-only"
                    aria-labelledby="imagen-etiqueta"
                    aria-describedby={`imagen-ayuda${imagen ? " imagen-nombre" : ""}${errores.imagen ? " imagen-error" : ""}`}
                    aria-invalid={errores.imagen ? true : undefined}
                    onChange={(e) => usarArchivo(e.target.files?.[0])}
                  />
                  {imagen ? (
                    <span className="block">
                      {/* Imagen local (blob:), next/image no aplica. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imagen.url} alt="Vista previa de la imagen elegida" className="aspect-[1200/630] w-full object-cover" />
                      <span id="imagen-nombre" className="flex items-center gap-1.5 bg-white px-3.5 py-2.5 text-sm wrap-anywhere text-tinta-suave">
                        <CheckCircle2 className="size-4 shrink-0 text-bosque" aria-hidden="true" />
                        {imagen.archivo.name} · {formatearPeso(imagen.archivo.size)} · tocá para cambiarla
                      </span>
                    </span>
                  ) : (
                    <span className="flex flex-col items-center gap-2 px-4 py-7 text-center">
                      <span className="grid size-13 place-items-center rounded-full bg-white text-terracota shadow-card">
                        <ImagePlus className="size-6" aria-hidden="true" />
                      </span>
                      <span>
                        <strong className="text-terracota-700">Subí una foto</strong> o arrastrala acá
                      </span>
                    </span>
                  )}
                </label>
                <p id="imagen-ayuda" className="text-sm text-tinta-suave">
                  JPG, PNG o WebP · hasta 5 MB · ideal 1200 × 630 px (horizontal)
                </p>
                {imagen && (
                  <button
                    type="button"
                    onClick={() => {
                      quitarImagen();
                      inputImagen.current?.focus();
                    }}
                    className="inline-flex min-h-10 items-center gap-1.5 self-start px-1 text-sm font-semibold text-red-700 hover:underline hover:underline-offset-3"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Quitar imagen
                  </button>
                )}
                <MensajeError id="imagen-error" mensaje={errores.imagen} />
              </div>
            </Paso>

            {/* 2. Cuándo */}
            <Paso numero={2} titulo="Cuándo">
              <div className="grid gap-4.5 sm:grid-cols-2">
                <Campo id="fechaInicio" etiqueta="Fecha de inicio" obligatorio error={errores.fechaInicio}>
                  <input
                    {...ariaCampo("fechaInicio", { error: errores.fechaInicio })}
                    type="date"
                    required
                    min={hoy || undefined}
                    value={valores.fechaInicio}
                    onChange={(e) => cambiar("fechaInicio", e.target.value)}
                    className={claseInput("fechaInicio")}
                  />
                </Campo>
                <Campo id="horaInicio" etiqueta="Hora de inicio" obligatorio={!valores.horaAConfirmar} error={errores.horaInicio}>
                  <input
                    {...ariaCampo("horaInicio", { error: errores.horaInicio })}
                    type="time"
                    required={!valores.horaAConfirmar}
                    disabled={valores.horaAConfirmar}
                    value={valores.horaInicio}
                    onChange={(e) => cambiar("horaInicio", e.target.value)}
                    className={claseInput("horaInicio")}
                  />
                </Campo>
              </div>

              <label className="relative inline-flex min-h-11 cursor-pointer items-center gap-2.5 self-start font-semibold text-bosque">
                <input
                  type="checkbox"
                  id="horaAConfirmar"
                  name="horaAConfirmar"
                  className="peer absolute size-5 opacity-0"
                  checked={valores.horaAConfirmar}
                  onChange={(e) => cambiar("horaAConfirmar", e.target.checked)}
                />
                <CajaCheck />
                <span>
                  Hora a confirmar <span className="text-sm font-normal text-tinta-suave">(todavía no sabés el horario)</span>
                </span>
              </label>

              {!valores.horaAConfirmar && (
                <div className="grid gap-4.5 sm:grid-cols-2">
                  <Campo
                    id="fechaFin"
                    etiqueta="Fecha de fin"
                    opcional
                    ayuda="Si dura varios días, poné el último."
                    error={errores.fechaFin}
                  >
                    <input
                      {...ariaCampo("fechaFin", { ayuda: true, error: errores.fechaFin })}
                      type="date"
                      min={valores.fechaInicio || hoy || undefined}
                      value={valores.fechaFin}
                      onChange={(e) => cambiar("fechaFin", e.target.value)}
                      className={claseInput("fechaFin")}
                    />
                  </Campo>
                  <Campo id="horaFin" etiqueta="Hora de fin" opcional error={errores.horaFin}>
                    <input
                      {...ariaCampo("horaFin", { error: errores.horaFin })}
                      type="time"
                      value={valores.horaFin}
                      onChange={(e) => cambiar("horaFin", e.target.value)}
                      className={claseInput("horaFin")}
                    />
                  </Campo>
                </div>
              )}
            </Paso>

            {/* 3. Dónde */}
            <Paso numero={3} titulo="Dónde">
              <CampoLugar
                estado={lugar}
                onChange={cambiarLugar}
                onDisponible={avisarDisponible}
                error={errores.lugar}
                deshabilitado={enviando}
              />
            </Paso>

            {/* 4. Precio */}
            <Paso numero={4} titulo="Precio">
              <label
                className={`relative flex cursor-pointer items-center gap-3.5 rounded-2xl border-[1.5px] px-4 py-3.5 transition-colors ${
                  valores.gratis ? "border-bosque bg-bosque-claro" : "border-linea"
                }`}
              >
                <input
                  type="checkbox"
                  role="switch"
                  id="gratis"
                  name="gratis"
                  className="peer absolute size-px opacity-0"
                  checked={valores.gratis}
                  onChange={(e) => cambiar("gratis", e.target.checked)}
                />
                <span
                  aria-hidden="true"
                  className="relative h-7 w-12 shrink-0 rounded-full bg-linea transition-colors peer-checked:bg-bosque peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracota"
                >
                  <span
                    className={`absolute top-0.75 left-0.75 size-5.5 rounded-full bg-white shadow-card transition-transform motion-reduce:transition-none ${valores.gratis ? "translate-x-5" : ""}`}
                  />
                </span>
                <span className="flex flex-col leading-tight text-bosque">
                  <strong>Es gratis</strong>
                  <span className="text-sm text-tinta-suave">Entrada libre y gratuita</span>
                </span>
              </label>

              <div className="grid gap-4.5 sm:grid-cols-2">
                <Campo
                  id="precio"
                  etiqueta="Precio de la entrada"
                  opcional
                  ayuda={valores.gratis ? "No hace falta: es gratis." : "Si lo dejás vacío, aparece «Consultar precio»."}
                  error={errores.precio}
                >
                  <div className="relative">
                    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-semibold text-tinta-suave">
                      $
                    </span>
                    <input
                      {...ariaCampo("precio", { ayuda: true, error: errores.precio })}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="5.000"
                      disabled={valores.gratis}
                      value={valores.precio}
                      onChange={(e) => cambiar("precio", e.target.value)}
                      className={`${claseInput("precio")} pl-8`}
                    />
                  </div>
                </Campo>
                <Campo id="linkEntradas" etiqueta="Link de entradas" opcional error={errores.linkEntradas}>
                  <input
                    {...ariaCampo("linkEntradas", { error: errores.linkEntradas })}
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="https://…"
                    value={valores.linkEntradas}
                    onChange={(e) => cambiar("linkEntradas", e.target.value)}
                    className={claseInput("linkEntradas")}
                  />
                </Campo>
              </div>
            </Paso>

            {/* 5. Contacto */}
            <Paso numero={5} titulo="Contacto">
              <div className="grid gap-4.5 sm:grid-cols-2">
                <Campo id="organizador" etiqueta="Organizador" opcional error={errores.organizador}>
                  <input
                    {...ariaCampo("organizador", { error: errores.organizador })}
                    type="text"
                    maxLength={MAX_NOMBRE}
                    autoComplete="organization"
                    placeholder="Ej.: Centro de Jubilados"
                    value={valores.organizador}
                    onChange={(e) => cambiar("organizador", e.target.value)}
                    className={claseInput("organizador")}
                  />
                </Campo>
                <Campo
                  id="instagram"
                  etiqueta="Instagram"
                  opcional
                  ayuda="Solo el usuario. Si pegás el link, lo acomodamos."
                  error={errores.instagram}
                >
                  <div className="relative">
                    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-semibold text-tinta-suave">
                      @
                    </span>
                    <input
                      {...ariaCampo("instagram", { ayuda: true, error: errores.instagram })}
                      type="text"
                      autoCapitalize="none"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="tuusuario"
                      value={valores.instagram}
                      onChange={(e) => cambiar("instagram", e.target.value)}
                      onBlur={(e) => cambiar("instagram", normalizarInstagram(e.target.value))}
                      className={`${claseInput("instagram")} pl-8`}
                    />
                  </div>
                </Campo>
              </div>

              <Campo
                id="email"
                etiqueta="Tu email"
                obligatorio
                ayuda={
                  <>
                    <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                    Solo lo usamos para avisarte cuando revisemos tu evento. No se publica.
                  </>
                }
                error={errores.email}
              >
                <input
                  {...ariaCampo("email", { ayuda: true, error: errores.email })}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  placeholder="nombre@correo.com"
                  value={valores.email}
                  onChange={(e) => cambiar("email", e.target.value)}
                  className={claseInput("email")}
                />
              </Campo>
            </Paso>
          </fieldset>

          {/* Vista previa colapsable (solo mobile) */}
          <details className="group rounded-card border border-linea bg-crema-200 lg:hidden">
            <summary className="flex min-h-13 cursor-pointer list-none items-center gap-2 rounded-card px-4 py-2 font-semibold text-bosque [&::-webkit-details-marker]:hidden">
              <Eye className="size-4.5 text-terracota" aria-hidden="true" />
              Ver cómo va a quedar
              <ChevronDown className="ml-auto size-4.5 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="mx-auto w-full max-w-80 px-4 pb-4">
              <VistaPrevia datos={previa} />
            </div>
          </details>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
            <button
              type="submit"
              disabled={enviando}
              aria-busy={enviando}
              className="inline-flex min-h-13 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-terracota-700 px-8 text-[1.05rem] font-semibold text-white shadow-card transition-colors hover:bg-terracota-800 active:scale-[0.98] disabled:cursor-progress disabled:bg-terracota-800 sm:w-auto"
            >
              {enviando ? (
                <>
                  <span aria-hidden="true" className="size-4.5 animate-spin rounded-full border-[2.5px] border-current border-r-transparent motion-reduce:animate-[spin_2.4s_linear_infinite]" />
                  Enviando…
                </>
              ) : (
                <>
                  <Send className="size-4.5" aria-hidden="true" />
                  Enviar para revisión
                </>
              )}
            </button>
            <p className="text-center text-sm text-tinta-suave sm:text-left">
              Al enviarlo aceptás que revisemos y editemos la info antes de publicarla.
            </p>
            <p className="sr-only" aria-live="polite">
              {enviando ? "Enviando tu evento…" : ""}
            </p>
          </div>
        </form>

        {/* Vista previa en vivo (desktop) */}
        <aside aria-labelledby="previa-titulo" className="hidden h-full lg:block">
          <div className="sticky top-28 flex flex-col gap-4">
            <p id="previa-titulo" className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] text-terracota-700 uppercase">
              <Eye className="size-4" aria-hidden="true" />
              Vista previa
            </p>
            <VistaPrevia datos={previa} />
            <p className="flex items-start gap-2.5 rounded-2xl bg-crema-200 px-4 py-3.5 text-sm text-bosque">
              <Hourglass className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
              <span>
                Tu evento queda <strong>pendiente</strong> hasta que lo revisemos. Suele ser en el día.
              </span>
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

/** Campos con error en el orden del formulario. */
function ordenados(err: Errores): CampoPropuesta[] {
  return (Object.keys(ROTULOS) as CampoPropuesta[]).filter((c) => err[c]);
}

/** Lleva el foco a un campo (el lugar puede ser el buscador o el botón "Cambiar"). */
function enfocar(campo: CampoPropuesta, sinScroll = false) {
  const el = document.getElementById(campo);
  if (!el) return;
  el.focus({ preventScroll: sinScroll });
  if (!sinScroll) el.scrollIntoView({ block: "center", behavior: "smooth" });
}

/** Mensaje armado para mandar el flyer por WhatsApp (la otra vía para sumar un evento). */
const MENSAJE_FLYER = "¡Hola! Quiero sumar un evento a Que hay Ayacucho. Les mando el flyer con la fecha, la hora y el lugar.";

function Cabecera() {
  return (
    <header className="border-b border-linea bg-[radial-gradient(60rem_22rem_at_100%_0%,var(--color-terracota-claro),transparent_70%),radial-gradient(40rem_18rem_at_0%_100%,var(--color-bosque-claro),transparent_70%)]">
      <div className="mx-auto max-w-7xl px-5 pt-9 pb-7 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-12 lg:px-8 lg:pt-14 lg:pb-11 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-16">
        <div>
          <p className="mb-3 text-xs font-bold tracking-[0.08em] text-terracota-700 uppercase">Agenda abierta a todos · Gratis</p>
          <h1 className="font-display text-[clamp(2.6rem,11vw,5rem)] leading-[0.95] font-bold text-bosque">
            Sumá tu <em className="font-medium text-terracota">evento</em>
          </h1>
          <p className="mt-3.5 max-w-160 text-lg text-tinta-suave">
            Es gratis. Completá el formulario o mandanos el flyer por WhatsApp: lo revisamos y, si está todo bien, sale en la
            agenda.
          </p>
          <ol className="mt-6 flex flex-wrap gap-2">
            {["Completás el formulario", "Lo revisamos", "Sale en la agenda"].map((paso, i) => (
              <li
                key={paso}
                className="inline-flex items-center gap-2 rounded-full border border-linea bg-white py-1.5 pr-3.5 pl-1.5 text-sm font-semibold text-bosque"
              >
                <span aria-hidden="true" className="grid size-6.5 place-items-center rounded-full bg-bosque font-display text-sm text-crema">
                  {i + 1}
                </span>
                {paso}
              </li>
            ))}
          </ol>
        </div>

        {/* La vía rápida: el flyer por WhatsApp. El equipo lo carga y pasa por la misma moderación. */}
        <aside aria-labelledby="flyer-titulo" className="mt-7 rounded-card border border-linea bg-white p-5 shadow-card lg:mt-0">
          <h2 id="flyer-titulo" className="font-display text-xl leading-tight font-bold text-bosque">
            ¿Tenés el flyer listo?
          </h2>
          <p className="mt-1.5 text-[0.95rem] text-tinta-suave">Mandalo por WhatsApp con la fecha y el lugar, y lo cargamos nosotros.</p>
          <a
            href={urlWhatsappEquipo(MENSAJE_FLYER)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
          >
            <WhatsAppIcon className="size-4.5" />
            Mandar el flyer
          </a>
        </aside>
      </div>
    </header>
  );
}

function Exito({
  titulo,
  onOtro,
}: {
  titulo: React.RefObject<HTMLHeadingElement | null>;
  onOtro: () => void;
}) {
  return (
    <section aria-labelledby="exito-titulo" className="mx-auto max-w-7xl px-5 pt-12 pb-14 sm:pt-18 lg:px-8">
      <div className="relative mx-auto max-w-160 overflow-hidden rounded-card bg-white px-5 py-9 text-center shadow-card sm:px-12 sm:py-12">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-[radial-gradient(30rem_8rem_at_50%_0%,var(--color-bosque-claro),transparent_75%)]" />
        <span className="relative mb-5 inline-grid size-18 place-items-center rounded-full bg-terracota-700 text-white shadow-card-hover">
          <PartyPopper className="size-8" aria-hidden="true" />
        </span>
        <h1 id="exito-titulo" ref={titulo} tabIndex={-1} className="relative font-display text-[clamp(2rem,8vw,3.25rem)] leading-tight font-bold text-bosque focus:outline-none">
          ¡Gracias! <em className="block font-medium text-terracota">Recibimos tu evento</em>
        </h1>
        <p className="relative mt-3.5 mb-6 text-lg text-tinta-suave">Lo vamos a revisar y te avisamos por email.</p>
        <div className="relative mb-7 grid gap-2.5 text-left">
          <p className="flex items-start gap-2.5 rounded-2xl bg-crema px-4 py-3">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-bosque" aria-hidden="true" />
            <span>
              <strong>Recibido.</strong> Tu propuesta quedó pendiente de revisión.
            </span>
          </p>
          <p className="flex items-start gap-2.5 rounded-2xl bg-crema px-4 py-3">
            <Mail className="mt-0.5 size-5 shrink-0 text-bosque" aria-hidden="true" />
            <span>
              <strong>Te escribimos</strong> cuando esté publicada o si hay que corregir algo.
            </span>
          </p>
        </div>
        <div className="relative flex flex-col justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onOtro}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-bosque px-5 font-semibold text-crema transition-colors hover:bg-bosque-900"
          >
            <Plus className="size-4.5" aria-hidden="true" />
            Publicar otro
          </button>
          <Link
            href="/agenda"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-bosque px-5 font-semibold text-bosque transition-colors hover:bg-bosque hover:text-crema"
          >
            Ver la agenda
            <ArrowRight className="size-4.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
