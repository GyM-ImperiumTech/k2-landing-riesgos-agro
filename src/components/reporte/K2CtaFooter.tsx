import { ArrowRight } from "lucide-react";
import { FullBleed, COLUMNA_HERO } from "@/components/reporte/FullBleed";
import { SomosK2Hero } from "@/components/reporte/SomosK2Hero";
import { ReportCertifications } from "@/components/reporte/ReportBrandFooter";
import { SeccionReporte } from "@/components/reporte/SeccionReporte";
import { experienciaK2 } from "@/data/reporteRiesgoMineria";
import { EVENTOS, track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const K2_WEBSITE_URL = "https://www.k2.com.pe";

// Cierre del reporte: slide "+10 años" con la operación real, franja de
// certificaciones y CTA. Los números de emergencia NO van aquí — cierran la
// página como footer, desde PublicReportShell.
//
// Ojo: los FullBleed van como hijos directos de la <section>, en flujo de
// bloque. Si se meten dentro de un contenedor flex centrado (items-center), el
// centrado del flex les suma un desplazamiento propio y el bloque termina
// corrido cientos de px hacia la izquierda.
export function K2CtaFooter({ zona }: { zona?: string }) {
  // El CTA se define aquí (URL y medición en un solo lugar) pero se renderiza
  // dentro del slide, justo debajo del párrafo descriptivo de K2.
  const cta = (
    <a
      href={K2_WEBSITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-k2-tracked="cta"
      onClick={() => track(EVENTOS.ctaK2, { zona, destino: K2_WEBSITE_URL })}
      className="k2-cta-latido group inline-flex items-center gap-2.5 rounded-full bg-accent px-7 py-3.5 text-sm font-extrabold uppercase tracking-wide text-background transition-transform hover:scale-[1.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:px-9 sm:py-4 sm:text-base"
    >
      Conocer más de K2
      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
    </a>
  );

  return (
    <SeccionReporte id="experiencia-k2" numero="06" nombre="Experiencia K2" zona={zona}>
      {/* Sin encabezado propio: el "+10 años protegiendo operaciones críticas"
          del slide ya hace de título de la sección. */}
      <FullBleed>
        <SomosK2Hero titulo={experienciaK2.titulo} texto={experienciaK2.texto} cta={cta} />
      </FullBleed>

      {/* Certificaciones a todo el ancho de la pantalla, con márgenes laterales. */}
      <FullBleed>
        <div className={cn(COLUMNA_HERO, "mt-6")}>
          <ReportCertifications />
        </div>
      </FullBleed>
    </SeccionReporte>
  );
}
