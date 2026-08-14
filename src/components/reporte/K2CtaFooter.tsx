import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { ServiciosTable } from "@/components/reporte/ServiciosTable";
import { ReportCertifications, ReportEmergencyNumbers, SomosParteGrupoHng } from "@/components/reporte/ReportBrandFooter";

const K2_WEBSITE_URL = "https://www.k2.com.pe";

// Sección 5 — cierre compartido por todas las plantillas públicas:
// quiénes somos + Grupo HNG/certificaciones + servicios reales + CTA +
// números de emergencia, en ese orden.
export function K2CtaFooter() {
  return (
    <section className="k2-fade-up space-y-5">
      <ReportHeading
        lineOne="Somos K2"
        lineTwo="Especialistas en seguridad para entornos críticos"
        align="center"
      />

      <div className="flex items-center gap-3">
        <SomosParteGrupoHng className="h-8 w-auto opacity-90" />
      </div>
      <ReportCertifications />

      <div className="pt-2">
        <p className="eyebrow mb-3">Nuestros servicios</p>
        <ServiciosTable />
      </div>

      <div className="flex justify-center pt-1">
        <Button asChild className="group">
          <a href={K2_WEBSITE_URL} target="_blank" rel="noopener noreferrer">
            Conocer más de K2
            <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </Button>
      </div>

      <ReportEmergencyNumbers />
    </section>
  );
}
