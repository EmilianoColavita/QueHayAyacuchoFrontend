import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { site } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";

/** Barra naranja: suscripción por WhatsApp y llamado a publicar un evento. */
export function BarraWhatsapp() {
  return (
    <section aria-label="Sumate" className="mx-auto mt-10 max-w-7xl px-5 lg:px-8" data-revela>
      <div className="flex flex-col gap-4 rounded-card bg-terracota-700 grano p-5 font-semibold text-white md:flex-row md:items-center md:justify-between md:gap-5 md:rounded-2xl md:px-7 md:py-4">
        <p className="flex items-center gap-3 text-[1.05rem]">
          <WhatsAppIcon className="size-8 shrink-0" />
          Recibí la agenda del finde por WhatsApp
        </p>
        <span aria-hidden="true" className="hidden h-9 w-px bg-white/35 md:block" />
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-bosque px-5 text-crema transition-colors hover:bg-bosque-900 md:self-center"
        >
          <WhatsAppIcon className="size-4.5" />
          Sumate
        </a>
        <span aria-hidden="true" className="h-px bg-white/35 md:h-9 md:w-px" />
        <p className="flex items-center gap-3 text-[1.05rem]">
          <span>
            ¿Organizás un evento?{" "}
            <Link href="/publicar" className="underline underline-offset-3 hover:decoration-2">
              Publicalo gratis
            </Link>
          </span>
          <ChevronRight className="hidden size-5 md:block" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
