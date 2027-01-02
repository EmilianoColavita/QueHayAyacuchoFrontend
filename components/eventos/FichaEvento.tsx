import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CalendarPlus,
  ChevronRight,
  Clock,
  History,
  MapPin,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Anuncio, EventoDetalle, EventoResumen } from "@/lib/api";
import { formatearDia, formatearRangoEvento } from "@/lib/fechas";
import { urlComoLlegar, urlInstagram } from "@/lib/formato";
import {
  detallePrecio,
  fechaFicha,
  textoPrecio,
  urlCalendario,
  urlCompartirWhatsapp,
  urlMapaEmbed,
} from "@/lib/evento";
import { ParaCompletarLaSalida } from "@/components/anuncios/ParaCompletarLaSalida";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { IconoCategoria } from "@/components/ui/IconoCategoria";
import { Imagen } from "@/components/ui/Imagen";
import { TituloSeccion } from "@/components/ui/TituloSeccion";
import { BadgeFecha } from "./BadgeFecha";
import { EtiquetaDestacado, EtiquetaPrecio } from "./Etiquetas";
import { TarjetaEvento } from "./TarjetaEvento";

const boton = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 font-semibold transition-colors";
const botonPrimario = `${boton} bg-terracota-700 text-white hover:bg-terracota-800`;
const botonBorde = `${boton} border-[1.5px] border-bosque text-bosque hover:bg-bosque hover:text-crema`;
const botonBosque = `${boton} bg-bosque text-crema hover:bg-bosque-900`;
const enlaceNaranja =
  "inline-flex w-fit items-center gap-1 font-semibold text-terracota-700 hover:text-tinta hover:underline hover:underline-offset-[3px]";

const urlLugar = (slug: string) => `/lugares/${encodeURIComponent(slug)}`;
const urlAgendaCategoria = (slug: string) => `/agenda?categoria=${encodeURIComponent(slug)}`;

export type Relacionados = { titulo: ReactNode; href: string; eventos: EventoResumen[] };

type Props = {
  evento: EventoDetalle;
  pasado: boolean;
  relacionados: Relacionados | null;
  /** Anuncios afines a la categoría («Para completar la salida»). No se muestran si el evento ya pasó. */
  anuncios?: Anuncio[];
};

/** Ficha completa del evento (diseño: maqueta/borradores/v2/evento.html). */
export function FichaEvento({ evento: e, pasado, relacionados, anuncios = [] }: Props) {
  const compartir = urlCompartirWhatsapp(e);

  return (
    <>
      <article className="mx-auto max-w-7xl px-5 pt-4 pb-4 lg:px-8 lg:pt-6">
        <nav aria-label="Ubicación" className="mb-4 text-[0.9rem] text-tinta-suave">
          <ol className="flex items-center gap-1">
            <li>
              <Link href="/agenda" className="font-semibold text-bosque hover:text-terracota-600 hover:underline">
                Agenda
              </Link>
            </li>
            <li className="flex items-center gap-1">
              <ChevronRight className="size-4" aria-hidden="true" />
              <Link
                href={urlAgendaCategoria(e.categoria.slug)}
                className="font-semibold text-bosque hover:text-terracota-600 hover:underline"
              >
                {e.categoria.nombre}
              </Link>
            </li>
          </ol>
        </nav>

        {pasado && (
          <div role="status" className="mb-4 flex gap-3 rounded-card border border-linea bg-crema-200 p-4 text-tinta">
            <History className="mt-0.5 size-5 shrink-0 text-bosque" aria-hidden="true" />
            <p>
              <strong>Este evento ya pasó.</strong> Se hizo el {formatearDia(e.fechaInicio)}.{" "}
              <Link href="/agenda" className="font-semibold underline underline-offset-[3px]">
                Mirá lo que viene en la agenda
              </Link>
              .
            </p>
          </div>
        )}

        <figure className="relative -mx-5 aspect-4/3 overflow-hidden bg-crema-200 sm:mx-0 sm:aspect-video sm:rounded-card sm:shadow-card lg:aspect-auto lg:h-[min(70vh,40rem)]">
          <Imagen
            src={e.imagenUrl}
            alt={e.titulo}
            sizes="(min-width: 1280px) 1216px, 100vw"
            preload
            className={pasado ? "grayscale-[.55]" : ""}
          />
          <figcaption className="absolute bottom-4 left-4 flex flex-wrap gap-2 sm:bottom-5 sm:left-5">
            <Link
              href={urlAgendaCategoria(e.categoria.slug)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[0.9rem] font-semibold text-bosque shadow-card hover:bg-crema"
            >
              <IconoCategoria icono={e.categoria.icono} />
              {e.categoria.nombre}
            </Link>
            {e.destacado && <EtiquetaDestacado className="shadow-card" />}
          </figcaption>
        </figure>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-x-14 lg:gap-y-9">
          <header className="lg:col-start-1 lg:row-start-1">
            <h1 className="font-display text-[clamp(2.1rem,8vw,3.75rem)] leading-[1.02] font-bold text-balance text-bosque">
              {e.titulo}
            </h1>
            <p className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[1.05rem] text-tinta-suave">
              <span className="inline-flex items-center gap-2">
                {e.horaAConfirmar ? (
                  <Calendar className="size-[1.1rem] shrink-0 text-terracota" aria-hidden="true" />
                ) : (
                  <Clock className="size-[1.1rem] shrink-0 text-terracota" aria-hidden="true" />
                )}
                {formatearRangoEvento(e)}
              </span>
              <span aria-hidden="true">·</span>
              {e.lugar?.nombre ?? "Lugar a confirmar"}
            </p>
          </header>

          <aside aria-label="Datos del evento" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <DatosEvento evento={e} pasado={pasado} compartir={compartir} />
          </aside>

          <div className="flex flex-col gap-8 lg:col-start-1 lg:row-start-2">
            <Bloque id="t-desc" titulo="Sobre el evento">
              {e.descripcion ? (
                <p className="max-w-2xl text-[1.12rem] leading-[1.7] whitespace-pre-line first-letter:float-left first-letter:mt-1.5 first-letter:mr-2 first-letter:font-display first-letter:text-[3.4rem] first-letter:leading-[0.8] first-letter:font-bold first-letter:text-terracota">
                  {e.descripcion}
                </p>
              ) : (
                <p className="text-tinta-suave italic">El organizador todavía no cargó una descripción.</p>
              )}
            </Bloque>

            {e.organizador && (
              <Bloque id="t-organiza" titulo="Organiza">
                <div className="flex items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="font-display grid size-12 shrink-0 place-items-center rounded-full bg-bosque text-xl font-bold text-crema"
                  >
                    {e.organizador.nombre.charAt(0)}
                  </span>
                  <div>
                    <p className="font-semibold">{e.organizador.nombre}</p>
                    {e.organizador.instagram && (
                      <a href={urlInstagram(e.organizador.instagram)} target="_blank" rel="noopener" className={`${enlaceNaranja} text-[0.95rem]`}>
                        <InstagramIcon className="size-4" />@{e.organizador.instagram}
                      </a>
                    )}
                  </div>
                </div>
              </Bloque>
            )}

            {e.lugar && <MapaEvento lugar={e.lugar} />}
          </div>
        </div>

        <BarraMobile evento={e} pasado={pasado} compartir={compartir} />
      </article>

      {!pasado && <ParaCompletarLaSalida anuncios={anuncios} />}

      {relacionados && relacionados.eventos.length > 0 && (
        <section aria-labelledby="relacionados-titulo" className="mx-auto max-w-7xl px-5 pt-6 pb-12 lg:px-8 lg:pb-16">
          <TituloSeccion id="relacionados-titulo" largo verMas={{ href: relacionados.href }}>
            {relacionados.titulo}
          </TituloSeccion>
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {relacionados.eventos.slice(0, 3).map((r) => (
              <li key={r.id}>
                <TarjetaEvento evento={r} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function Bloque({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2
        id={id}
        className="font-display mb-3.5 flex items-center gap-3 text-[1.45rem] font-bold text-bosque after:h-px after:flex-1 after:bg-linea"
      >
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Dato({ Icono, children }: { Icono: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex gap-3 border-t border-linea py-3.5">
      <Icono className="mt-0.5 size-5 shrink-0 text-terracota" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-0.5">{children}</div>
    </li>
  );
}

function DatosEvento({ evento: e, pasado, compartir }: { evento: EventoDetalle; pasado: boolean; compartir: string }) {
  const fecha = fechaFicha(e);
  const comoLlegar = e.lugar ? urlComoLlegar(e.lugar) : null;

  return (
    <div className="rounded-card bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-26 lg:-mt-24 lg:p-7">
      <div className="mb-4 flex items-center justify-between">
        <BadgeFecha fecha={e.fechaInicio} className="bg-crema-200! shadow-none!" />
        <EtiquetaPrecio precio={e.precio} gratis={e.gratis} />
      </div>

      <ul>
        <Dato Icono={Calendar}>
          <span className="font-semibold">{fecha.titulo}</span>
          {fecha.sub &&
            (e.horaAConfirmar ? (
              <span className="w-fit rounded-full bg-terracota-claro px-2.5 py-0.5 text-[0.92rem] font-semibold text-terracota-700">
                {fecha.sub}
              </span>
            ) : (
              <span className="text-[0.92rem] text-tinta-suave">{fecha.sub}</span>
            ))}
        </Dato>

        <Dato Icono={MapPin}>
          {e.lugar ? (
            <>
              <Link href={urlLugar(e.lugar.slug)} className="font-semibold hover:text-bosque hover:underline hover:underline-offset-[3px]">
                {e.lugar.nombre}
              </Link>
              {e.lugar.direccion && <span className="text-[0.92rem] text-tinta-suave">{e.lugar.direccion}</span>}
              {comoLlegar && (
                <a href={comoLlegar} target="_blank" rel="noopener" className={`${enlaceNaranja} mt-0.5 text-[0.92rem]`}>
                  Cómo llegar <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              )}
            </>
          ) : (
            <>
              <span className="font-semibold">Lugar a confirmar</span>
              <span className="text-[0.92rem] text-tinta-suave">Lo vamos a publicar apenas el organizador lo confirme.</span>
            </>
          )}
        </Dato>

        <Dato Icono={Ticket}>
          <span className="font-semibold">{textoPrecio(e)}</span>
          <span className="text-[0.92rem] text-tinta-suave">{detallePrecio(e)}</span>
        </Dato>
      </ul>

      <div className="mt-2 flex flex-col gap-2.5">
        {!pasado && e.linkEntradas && (
          <a href={e.linkEntradas} target="_blank" rel="noopener" className={botonPrimario}>
            Comprar entradas <ArrowUpRight className="size-5" aria-hidden="true" />
          </a>
        )}
        {!pasado && (
          <a href={urlCalendario(e.slug)} download className={botonBorde}>
            <CalendarPlus className="size-5" aria-hidden="true" />
            Agregar al calendario
          </a>
        )}
        <a href={compartir} target="_blank" rel="noopener" className={botonBosque}>
          <WhatsAppIcon className="size-5" />
          Compartir por WhatsApp
        </a>
      </div>
    </div>
  );
}

function MapaEvento({ lugar }: { lugar: NonNullable<EventoDetalle["lugar"]> }) {
  const embed = urlMapaEmbed(lugar);
  const comoLlegar = urlComoLlegar(lugar);
  if (!embed) return null;

  return (
    <Bloque id="t-mapa" titulo="Cómo llegar">
      <div className="aspect-16/10 max-h-96 w-full overflow-hidden rounded-card bg-crema-200 shadow-card">
        <iframe src={embed} title={`Mapa de ${lugar.nombre}`} loading="lazy" className="block size-full border-0" />
      </div>
      <p className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.95rem] text-tinta-suave">
        {lugar.direccion && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4 text-terracota" aria-hidden="true" />
            {lugar.direccion}
          </span>
        )}
        {comoLlegar && (
          <a href={comoLlegar} target="_blank" rel="noopener" className={enlaceNaranja}>
            Abrir en Google Maps <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        )}
      </p>
    </Bloque>
  );
}

/**
 * Barra abajo en el celular con el precio y la acción principal. Es `sticky` dentro de la
 * ficha: acompaña el scroll mientras se lee el evento y se queda al final del artículo, así
 * nunca tapa los relacionados ni el footer. En desktop no se muestra.
 */
function BarraMobile({ evento: e, pasado, compartir }: { evento: EventoDetalle; pasado: boolean; compartir: string }) {
  return (
    <div
      role="region"
      aria-label="Acción principal"
      className="sticky bottom-0 z-40 -mx-5 mt-6 flex items-center gap-2.5 border-t border-linea bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-card-hover lg:hidden"
    >
      <div className="mr-auto flex flex-col leading-tight">
        <span className="text-xs font-semibold tracking-[0.06em] text-tinta-suave uppercase">{pasado ? "Ya pasó" : "Entrada"}</span>
        <strong className="font-display text-[1.35rem] text-bosque">{textoPrecio(e)}</strong>
      </div>
      <a
        href={compartir}
        target="_blank"
        rel="noopener"
        aria-label="Compartir por WhatsApp"
        className="grid size-12 shrink-0 place-items-center rounded-full border-[1.5px] border-linea text-bosque hover:bg-crema-200"
      >
        <WhatsAppIcon className="size-5" />
      </a>
      {pasado ? (
        <Link href="/agenda" className={botonBosque}>
          Ver próximos eventos
        </Link>
      ) : e.linkEntradas ? (
        <a href={e.linkEntradas} target="_blank" rel="noopener" className={botonPrimario}>
          Comprar entradas
        </a>
      ) : (
        <a href={urlCalendario(e.slug)} download className={botonPrimario}>
          <CalendarPlus className="size-5" aria-hidden="true" />
          Agendar
        </a>
      )}
    </div>
  );
}
