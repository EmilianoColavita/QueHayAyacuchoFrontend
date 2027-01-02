import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Gift, Megaphone, MousePointerClick, Star } from "lucide-react";
import type { PreciosPublicidad } from "@/lib/api";
import { preciosSeguros } from "@/lib/anuncios";
import { formatearPrecio } from "@/lib/formato";
import { urlWhatsappEquipo } from "@/lib/site";
import { Antetitulo } from "@/components/ui/Antetitulo";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";

const descripcion =
  "Anunciá tu comercio en la agenda cultural de Ayacucho: aparecé cuando los vecinos eligen qué hacer. Tres espacios por mes, el primer mes bonificado y el reporte de clics.";

export const metadata: Metadata = {
  title: "Anunciá tu comercio",
  description: descripcion,
  openGraph: { title: "Anunciá tu comercio en Que hay Ayacucho", description: descripcion, url: "/anunciar" },
  alternates: { canonical: "/anunciar" },
};

const MENSAJE = "¡Hola! Tengo un comercio en Ayacucho y quiero anunciar en Que hay Ayacucho.";
const mensajeEspacio = (espacio: string) => `¡Hola! Tengo un comercio en Ayacucho y me interesa el espacio «${espacio}» de Que hay Ayacucho.`;

type Espacio = {
  nombre: string;
  precio: (p: PreciosPublicidad) => number;
  descripcion: string;
  /** Filas del esquema; la resaltada es donde va el anuncio. */
  esquema: "arriba" | "entre" | "vidriera";
};

const espacios: Espacio[] = [
  {
    nombre: "Destacado arriba",
    precio: (p) => p.destacadoArriba,
    descripcion: "Un solo comercio por vez, justo debajo de los eventos destacados de la agenda y del Home, y en Lugares.",
    esquema: "arriba",
  },
  {
    nombre: "Entre eventos",
    precio: (p) => p.entreEventos,
    descripcion: "Tu tarjeta con logo y botón a tu WhatsApp, Instagram o web, debajo de los eventos de la agenda y del Home, y en la columna lateral en la computadora. Si elegís categorías, salís primero en esos eventos.",
    esquema: "entre",
  },
  {
    nombre: "Comercios que auspician",
    precio: (p) => p.vidriera,
    descripcion: "Tu logo, tu rubro y tu WhatsApp, Instagram o web en la grilla de comercios al pie del Home, de la agenda y de Lugares.",
    esquema: "vidriera",
  },
];

const pasos = [
  { titulo: "Nos escribís", texto: "Por WhatsApp, con tu rubro y el espacio que te interesa." },
  { titulo: "Armamos tu anuncio", texto: "Un texto de hasta 60 caracteres, tu logo o una foto, y a dónde lleva: WhatsApp, Instagram o tu web." },
  { titulo: "Te pasamos los clics", texto: "Todos los meses te contamos cuántos vecinos tocaron tu anuncio." },
];

const precio = (monto: number) => formatearPrecio(monto, false) ?? "";

export default async function AnunciarPage() {
  const precios = await preciosSeguros();
  const bonificado = precios?.primerMesBonificado ?? false;

  return (
    <div className="pb-14">
      <header className="border-b border-linea bg-[radial-gradient(60rem_22rem_at_100%_0%,var(--color-terracota-claro),transparent_70%),radial-gradient(40rem_18rem_at_0%_100%,var(--color-bosque-claro),transparent_70%)]">
        <div className="mx-auto max-w-7xl px-5 pt-9 pb-8 lg:px-8 lg:pt-14 lg:pb-12">
          <Antetitulo Icono={Megaphone}>Para comercios de Ayacucho</Antetitulo>
          <h1 className="font-display text-[clamp(2.6rem,11vw,5rem)] leading-[0.95] font-bold text-bosque">
            Anunciá tu <em className="font-medium text-terracota">comercio</em>
          </h1>
          <p className="mt-4 max-w-160 text-lg text-tinta-suave">
            Aparecé justo cuando los vecinos están eligiendo qué hacer. Cada anuncio lleva a tu WhatsApp, tu Instagram o tu web, y
            todos los meses te pasamos cuántos clics tuviste.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={urlWhatsappEquipo(MENSAJE)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracota-700 px-6 font-semibold text-white transition-colors hover:bg-terracota-800"
            >
              <WhatsAppIcon className="size-5" />
              Quiero anunciar
            </a>
            {bonificado && (
              <p className="inline-flex items-center gap-2 rounded-full bg-bosque-claro px-4 py-2 font-semibold text-bosque">
                <Gift className="size-4.5" aria-hidden="true" />
                El primer mes es bonificado
              </p>
            )}
          </div>
        </div>
      </header>

      <section aria-labelledby="espacios-titulo" className="mx-auto max-w-7xl px-5 pt-10 lg:px-8 lg:pt-14">
        <h2 id="espacios-titulo" className="font-display mb-6 text-[clamp(1.6rem,4vw,2.25rem)] leading-tight font-bold text-bosque">
          Elegí tu <em className="font-medium text-terracota">espacio</em>
        </h2>
        <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
          {espacios.map((e) => (
            <li key={e.nombre} className="flex flex-col rounded-card bg-white p-5 shadow-card sm:p-6">
              <Esquema tipo={e.esquema} />
              <h3 className="font-display mt-5 text-[1.45rem] leading-tight font-bold text-bosque">{e.nombre}</h3>
              <p className="mt-1">
                {precios ? (
                  <>
                    <strong className="font-display text-[2rem] font-bold text-terracota-700">{precio(e.precio(precios))}</strong>
                    <span className="ml-1.5 text-tinta-suave">por mes</span>
                  </>
                ) : (
                  <span className="font-semibold text-terracota-700">Consultá el precio</span>
                )}
              </p>
              <p className="mt-2 text-tinta-suave">{e.descripcion}</p>
              <a
                href={urlWhatsappEquipo(mensajeEspacio(e.nombre))}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 pt-4 font-semibold text-terracota-700 hover:text-tinta hover:underline hover:underline-offset-[3px]"
              >
                Quiero este espacio <ArrowRight className="size-4.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-tinta-suave">
          {bonificado ? "El primer mes no se cobra. " : ""}Los anuncios llevan el rótulo «Auspicia» para que se distingan de los eventos.
        </p>
      </section>

      <section aria-labelledby="evento-destacado-titulo" className="mx-auto max-w-7xl px-5 pt-10 lg:px-8 lg:pt-14">
        <div className="flex flex-col gap-5 rounded-card bg-bosque grano p-6 text-crema sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-terracota-700 px-3 py-0.5 text-sm font-semibold text-white">
              <Star className="size-3.5 fill-current" aria-hidden="true" />
              Destacado
            </p>
            <h2 id="evento-destacado-titulo" className="font-display mt-3 text-[clamp(1.6rem,4vw,2.1rem)] leading-tight font-bold text-white">
              ¿Organizás un evento? <em className="font-medium text-terracota">Destacalo</em>
            </h2>
            <p className="mt-2 text-crema/90">
              Sale con la etiqueta «Destacado» y en el banner del Home; el próximo destacado es lo primero que se ve en el celular.
              {precios && ` Hay lugar para ${precios.cupoDestacadosPorDia} ${precios.cupoDestacadosPorDia === 1 ? "evento destacado" : "eventos destacados"} por día.`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3 md:items-end">
            {precios && (
              <p>
                <strong className="font-display text-[2rem] font-bold text-white">{precio(precios.eventoDestacado)}</strong>
                <span className="ml-1.5 text-crema/80">por evento</span>
              </p>
            )}
            <a
              href={urlWhatsappEquipo(mensajeEspacio("Evento destacado"))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-crema px-5 font-semibold text-bosque transition-colors hover:bg-white"
            >
              <WhatsAppIcon className="size-4.5" />
              Destacar mi evento
            </a>
          </div>
        </div>
      </section>

      <section aria-labelledby="como-titulo" className="mx-auto max-w-7xl px-5 pt-10 lg:px-8 lg:pt-14">
        <h2 id="como-titulo" className="font-display mb-6 text-[clamp(1.6rem,4vw,2.25rem)] leading-tight font-bold text-bosque">
          Cómo <em className="font-medium text-terracota">funciona</em>
        </h2>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
          {pasos.map((p, i) => (
            <li key={p.titulo} className="flex gap-4">
              <span aria-hidden="true" className="font-display grid size-11 shrink-0 place-items-center rounded-full bg-bosque text-xl font-bold text-crema">
                {i + 1}
              </span>
              <div>
                <h3 className="text-[1.1rem] font-bold text-tinta">{p.titulo}</h3>
                <p className="mt-0.5 text-tinta-suave">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 flex items-center gap-2 text-tinta-suave">
          <MousePointerClick className="size-5 shrink-0 text-terracota" aria-hidden="true" />
          Contamos cada clic en tu anuncio: sin estimaciones, lo que tocaron los vecinos.
        </p>
      </section>

      <p className="mx-auto mt-12 max-w-7xl border-t border-linea px-5 pt-6 text-[1.05rem] lg:px-8">
        ¿Organizás un evento?{" "}
        <Link href="/publicar" className="font-semibold text-terracota-700 underline underline-offset-3 hover:decoration-2">
          Sumalo gratis a la agenda
        </Link>
      </p>
    </div>
  );
}

/** Mini esquema de la página con el lugar del anuncio resaltado en terracota. Decorativo. */
function Esquema({ tipo }: { tipo: Espacio["esquema"] }) {
  const fila = "h-4 rounded-md bg-linea";
  const resaltada = "h-4 rounded-md bg-terracota ring-2 ring-terracota-700/30";
  return (
    <div aria-hidden="true" className="rounded-xl bg-crema-200 p-3">
      {tipo === "vidriera" ? (
        <div className="grid h-26 grid-cols-2 grid-rows-3 gap-1.5">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={`rounded-md ${i < 4 ? "bg-terracota ring-2 ring-terracota-700/30" : "bg-linea"}`} />
          ))}
        </div>
      ) : (
        <div className="flex h-26 flex-col gap-1.5">
          {Array.from({ length: 5 }, (_, i) => {
            const marcada = tipo === "arriba" ? i === 0 : i === 3;
            return <span key={i} className={marcada ? resaltada : fila} />;
          })}
        </div>
      )}
    </div>
  );
}
