import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { NoticiasZonaList } from "@/components/reporte/NoticiasZonaList";
import { ServiciosTable } from "@/components/reporte/ServiciosTable";
import { ReportCertifications, ReportEmergencyNumbers, SomosParteGrupoHng } from "@/components/reporte/ReportBrandFooter";
import { CornerBrackets } from "@/components/k2/CornerBrackets";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { getProspecto, ZONA_LABEL } from "@/data/prospectosMineria";
import { recomendacionesSeguridad } from "@/data/contenidoReporteMineria";
import { trackPageView } from "@/lib/analytics";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

export default function ReporteProspecto() {
  const { prospectoId } = useParams();
  const prospecto = prospectoId ? getProspecto(prospectoId) : undefined;

  useEffect(() => {
    trackPageView(`/reporte/${prospectoId ?? ""}`);
  }, [prospectoId]);

  if (!prospecto) {
    return (
      <div className="k2-landing min-h-screen flex items-center justify-center p-6 bg-background">
        <Card className="k2-tech-card max-w-md w-full">
          <CardContent className="p-8 text-center space-y-2">
            <h1 className="text-xl font-semibold">Reporte no encontrado</h1>
            <p className="text-sm text-muted-foreground">El enlace no corresponde a ningún reporte activo.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="k2-landing relative min-h-screen bg-background">
      <CornerBrackets corner="top-right" />
      <CornerBrackets corner="bottom-left" />

      <header className="relative bg-background-elev text-foreground">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-6 py-7">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto md:h-14" />
          <div>
            <span className="eyebrow">Inteligencia de riesgo · Sector minero</span>
            <div className="mt-1.5 text-lg font-semibold text-white">K2 · Reporte de Riesgo</div>
            <div className="text-xs text-foreground/70">{prospecto.empresa} · {ZONA_LABEL[prospecto.zona]}</div>
          </div>
        </div>
        <div className="cyan-divider" />
      </header>

      <main className="relative max-w-3xl mx-auto p-6 md:p-10 space-y-8">
        <Card className="border-dashed border-border/70 bg-card/60">
          <CardContent className="p-3 text-xs text-muted-foreground">
            Reporte de referencia preparado para {prospecto.empresa} — operación en {prospecto.region}. Contenido de ejemplo para revisión del analista antes del envío.
          </CardContent>
        </Card>

        <NoticiasZonaList
          zona={prospecto.zona}
          subtituloNoticias={`Relevantes para la operación en ${prospecto.region}`}
        />

        <div className="cyan-divider" />

        <section>
          <ReportHeading lineOne="Recomendaciones de seguridad" />
          <ul className="mt-4 space-y-1.5 text-sm text-white/90">
            {recomendacionesSeguridad.map((r, i) => (
              <li key={i} className="flex gap-2"><span className="text-accent">·</span><span>{r}</span></li>
            ))}
          </ul>
        </section>

        <div className="cyan-divider" />

        <section>
          <ReportHeading lineOne="Protección especializada" lineTwo="para operaciones críticas" />
          <div className="mt-4">
            <ServiciosTable />
          </div>
        </section>

        <ReportCertifications />
        <ReportEmergencyNumbers />

        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border/60">
          <p className="pt-4">Reporte elaborado por el equipo de inteligencia de K2 Seguridad y Resguardo.</p>
          <div className="mt-3 flex justify-center">
            <SomosParteGrupoHng />
          </div>
        </div>
      </main>
    </div>
  );
}
