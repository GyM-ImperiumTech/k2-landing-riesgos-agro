import { ArrowRight } from "lucide-react";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { FullBleed } from "@/components/reporte/FullBleed";
import { SomosK2Hero } from "@/components/reporte/SomosK2Hero";
import { ReportCertifications, SomosParteGrupoHng } from "@/components/reporte/ReportBrandFooter";

const K2_WEBSITE_URL = "https://www.k2.com.pe";

// Cierre del reporte: slide "+10 años" con la operación real, franja de
// certificaciones y CTA. Los números de emergencia NO van aquí — cierran la
// página como footer, desde PublicReportShell.
export function K2CtaFooter() {
  return (
    <section className="k2-fade-up">
      <ReportHeading
        lineOne="Somos K2"
        lineTwo="Especialistas en seguridad para entornos críticos"
        align="center"
      />

      <FullBleed>
        <SomosK2Hero />
      </FullBleed>

      <div className="mt-8 flex flex-col items-center gap-6">
        <SomosParteGrupoHng className="h-8 w-auto opacity-90" />
        {/* Las 8 certificaciones no entran en una fila dentro de la columna de
            contenido (max-w-3xl); se ensanchan para no partirse. */}
        <FullBleed maxWidth={1040}>
          <ReportCertifications />
        </FullBleed>

        <a
          href={K2_WEBSITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="k2-cta-latido group mt-2 inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-sm font-extrabold uppercase tracking-wide text-background transition-transform hover:scale-[1.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:px-9 sm:py-4 sm:text-base"
        >
          Conocer más de K2
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}
