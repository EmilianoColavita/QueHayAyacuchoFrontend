import Link from "next/link";
import { CalendarDays, CalendarSearch } from "lucide-react";

export default function EventoNoEncontrado() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-xl rounded-card bg-white px-5 py-10 text-center shadow-card sm:px-10 sm:py-14">
        <div aria-hidden="true" className="mb-4 inline-grid size-18 place-items-center rounded-full bg-terracota-claro text-terracota-700">
          <CalendarSearch className="size-8" />
        </div>
        <p className="mb-1.5 text-[0.8rem] font-bold tracking-widest text-tinta-suave uppercase">Error 404</p>
        <h1 className="font-display text-[clamp(2rem,7vw,3rem)] leading-tight font-bold text-bosque [&_em]:text-terracota">
          No encontramos <em>este evento</em>
        </h1>
        <p className="mx-auto mt-4 mb-6 max-w-md text-tinta-suave">
          Puede que el link esté mal escrito o que el evento ya no esté publicado. En la agenda vas a encontrar todo lo que se
          viene en Ayacucho.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link
            href="/agenda"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracota-700 px-6 font-semibold text-white transition-colors hover:bg-terracota-800"
          >
            <CalendarDays className="size-5" aria-hidden="true" />
            Ver la agenda
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-bosque px-6 font-semibold text-bosque transition-colors hover:bg-bosque hover:text-crema"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </section>
  );
}
