import { site } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";

/** Barra naranja: suscripción a la agenda del finde por WhatsApp. (Sumar un evento va en SumaTuParte.) */
export function BarraWhatsapp() {
  return (
    <section aria-label="Sumate" className="mx-auto mt-10 max-w-7xl px-5 lg:px-8" data-revela>
      <div className="flex flex-col gap-4 rounded-card bg-terracota-700 grano p-5 font-semibold text-white md:flex-row md:items-center md:justify-center md:gap-8 md:rounded-2xl md:px-7 md:py-4">
        <p className="flex items-center gap-3 text-[1.05rem]">
          <WhatsAppIcon className="size-8 shrink-0" />
          Recibí la agenda del finde por WhatsApp
        </p>
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-bosque px-5 text-crema transition-colors hover:bg-bosque-900 md:self-center"
        >
          <WhatsAppIcon className="size-4.5" />
          Sumate
        </a>
      </div>
    </section>
  );
}
