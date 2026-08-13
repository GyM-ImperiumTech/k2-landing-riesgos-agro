import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { NoticiasZonaList } from "@/components/reporte/NoticiasZonaList";
import { PublicReportShell } from "@/components/reporte/PublicReportShell";
import { getProspecto, ZONA_LABEL } from "@/data/prospectosMineria";
import { trackPageView } from "@/lib/analytics";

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
    <PublicReportShell
      eyebrow="Inteligencia de riesgo · Sector minero"
      titulo="K2 · Reporte de Riesgo"
      subtitulo={`${prospecto.empresa} · ${ZONA_LABEL[prospecto.zona]}`}
    >
      <Card className="border-dashed border-border/70 bg-card/60">
        <CardContent className="p-3 text-xs text-muted-foreground">
          Reporte de referencia preparado para {prospecto.empresa} — operación en {prospecto.region}. Contenido de ejemplo para revisión del analista antes del envío.
        </CardContent>
      </Card>

      <NoticiasZonaList
        zona={prospecto.zona}
        subtituloNoticias={`Relevantes para la operación en ${prospecto.region}`}
      />
    </PublicReportShell>
  );
}
