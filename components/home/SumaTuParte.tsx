import Link from "next/link";
import { ArrowRight, CirclePlus, Megaphone } from "lucide-react";
import { preciosSeguros } from "@/lib/anuncios";

/**
 * Cierre de la home (maqueta de la socia), antes del footer: dos tarjetas grandes, lado a lado en
 * escritorio y apiladas en el celular. «¿Organizás algo?» lleva a /publicar y «¿Tenés un
 * comercio?», destacada en terracota, a /anunciar, con la bonificación vigente de
 * GET /publicidad/precios (si el backend no responde, sin esa línea).
 */
export async function SumaTuParte() {
  const precios = await preciosSeguros();
  const bonificacion = precios?.primerMesBonificado ? " El primer mes, bonificado." : "";

  return (
    <section aria-label="Sumá tu parte" className="mx-auto mt-10 grid max-w-7xl gap-4 px-5 md:grid-cols-2 md:gap-5 lg:px-8" data-revela>
      <div className="flex flex-col items-start rounded-2xl bg-bosque-claro grano p-6 text-bosque md:p-8">
        <CirclePlus className="size-8" strokeWidth={1.75} aria-hidden="true" />
        <h2 className="font-display mt-3 text-[1.75rem] leading-tight font-bold">¿Organizás algo?</h2>
        <p className="mt-1.5 text-[1.05rem] text-tinta">Sumá tu evento a la agenda. Es gratis.</p>
        <Link
          href="/publicar"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-bosque px-6 font-semibold text-crema transition-colors hover:bg-bosque-900"
        >
          Sumar mi evento
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
      <div className="flex flex-col items-start rounded-2xl bg-terracota-700 grano p-6 text-white md:p-8">
        <Megaphone className="size-8" strokeWidth={1.75} aria-hidden="true" />
        <h2 className="font-display mt-3 text-[1.75rem] leading-tight font-bold">¿Tenés un comercio?</h2>
        <p className="mt-1.5 text-[1.05rem]">Mostralo a quienes buscan qué hacer.{bonificacion}</p>
        <Link
          href="/anunciar"
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-tinta px-6 font-semibold text-crema transition-colors hover:bg-bosque-900"
        >
          Ver espacios y precios
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
