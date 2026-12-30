import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CalendarX } from "lucide-react";
import { getEventosCuando, type Anuncio, type DiaISO, type EventoResumen, type Pagina } from "@/lib/api";
import { CUANDOS, type Cuando } from "@/lib/fechas";
import { FILTROS_VACIOS, FRASE_CUANDO, textoCantidad, urlAgenda, type MesCalendario } from "@/lib/agenda";
import { ListaEventos } from "@/components/eventos/ListaEventos";
import { BotonCalendario } from "@/components/agenda/CalendarioAgenda";
import { ColumnaCalendario } from "@/components/agenda/ColumnaCalendario";
import { FiltroHome } from "./FiltroHome";

/** Eventos por opción en la home; el resto, en la agenda. */
const POR_OPCION = 12;
/** Si hoy no hay nada, la home arranca en la primera de estas que tenga eventos. */
const PREFERIDAS: Cuando[] = ["hoy", "manana", "finde"];

const vacia: Pagina<EventoResumen> = { content: [], page: 0, size: 0, totalElements: 0, totalPages: 0 };

type Props = {
  hoy: DiaISO;
  calendario: MesCalendario[];
  /** Primer banner (debajo de los destacados) y siguiente (debajo de los normales). */
  anuncioArriba: Anuncio | null;
  anuncioAbajo: Anuncio | null;
  /** Anuncios de la columna derecha de escritorio (sin repetir los de la lista). */
  anunciosLateral: Anuncio[];
};

/**
 * Eventos de la home, como en la maqueta de la socia: la barra Hoy / Mañana / Finde / Mes / Más
 * adelante justo debajo del hero y la lista filtrada (sin título de sección); en escritorio, el
 * calendario a la derecha, igual que en la agenda. Arranca en Hoy; si hoy no hay eventos, en
 * Mañana o en el Finde (y se ve cuál está activa).
 */
export async function EventosHome({ hoy, calendario, anuncioArriba, anuncioAbajo, anunciosLateral }: Props) {
  const paginas = await Promise.all(
    CUANDOS.map(async (c) => {
      try {
        return await getEventosCuando(c, { size: POR_OPCION });
      } catch (error) {
        console.error(`[home] No se pudieron cargar los eventos de «${c}»:`, error);
        return vacia;
      }
    }),
  );
  const porCuando = Object.fromEntries(CUANDOS.map((c, i) => [c, paginas[i]])) as Record<Cuando, Pagina<EventoResumen>>;
  const inicial =
    PREFERIDAS.find((c) => porCuando[c].content.length > 0) ?? CUANDOS.find((c) => porCuando[c].content.length > 0) ?? "hoy";

  const paneles = Object.fromEntries(
    CUANDOS.map((c) => {
      const { content, totalElements } = porCuando[c];
      const panel =
        content.length === 0 ? (
          <SinEventos cuando={c} />
        ) : (
          <>
            <p className="mb-5 text-[0.95rem] text-tinta-suave" aria-live="polite">
              <strong className="font-display mr-1 text-[1.35rem] text-bosque">{totalElements}</strong>
              {textoCantidad(totalElements, { cuando: c, dia: null })}
            </p>
            <ListaEventos
              eventos={content}
              hoy={hoy}
              id={`home-${c}`}
              anuncioArriba={anuncioArriba}
              anuncioAbajo={anuncioAbajo}
              etiqueta={`Eventos de ${FRASE_CUANDO[c]}`}
              pie={
                totalElements > content.length && (
                  <div className="mt-8 flex justify-center">
                    <Link
                      href={urlAgenda({ cuando: c })}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border-[1.5px] border-bosque px-6 font-semibold text-bosque transition-colors hover:bg-bosque hover:text-crema"
                    >
                      Ver los {totalElements} en la agenda
                      <ArrowRight className="size-5" aria-hidden="true" />
                    </Link>
                  </div>
                )
              }
            />
          </>
        );
      return [c, panel];
    }),
  ) as Record<Cuando, ReactNode>;

  const hrefs = Object.fromEntries(CUANDOS.map((c) => [c, urlAgenda({ cuando: c })])) as Record<Cuando, string>;

  return (
    <FiltroHome
      inicial={inicial}
      paneles={paneles}
      hrefs={hrefs}
      calendario={<BotonCalendario meses={calendario} hoy={hoy} filtros={FILTROS_VACIOS} />}
      lateral={<ColumnaCalendario calendario={calendario} hoy={hoy} filtros={FILTROS_VACIOS} anuncios={anunciosLateral} />}
    />
  );
}

function SinEventos({ cuando }: { cuando: Cuando }) {
  return (
    <div className="rounded-card bg-white px-5 py-12 text-center text-tinta-suave shadow-card">
      <CalendarX className="mx-auto mb-3 size-12 text-terracota" aria-hidden="true" />
      <h2 className="font-display text-xl font-bold text-bosque">No hay eventos cargados para {FRASE_CUANDO[cuando]}</h2>
      <p className="mt-1">
        Probá con otra fecha o mirá{" "}
        <Link href="/agenda" className="font-semibold text-terracota-600 underline underline-offset-4">
          toda la agenda
        </Link>
        .
      </p>
    </div>
  );
}
