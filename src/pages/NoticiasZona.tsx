import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { NoticiasZonaList } from "@/components/reporte/NoticiasZonaList";
import { PublicReportShell } from "@/components/reporte/PublicReportShell";
import { PortadaReporte } from "@/components/reporte/PortadaReporte";
import { ZONA_LABEL, ZONA_REGIONES } from "@/data/prospectosMineria";
import { trackPageView } from "@/lib/analytics";
import type { ZonaMinera } from "@/types/k2";
// TODO: reemplazar por la foto real que dio el usuario para la portada
// (equipo K2 en socavón minero) en cuanto comparta la ruta del archivo.
import portadaBg from "@/assets/reporte-bg.jpg";

const ZONAS_VALIDAS: ZonaMinera[] = ["norte", "centro", "sur"];

function esZonaValida(zona: string | undefined): zona is ZonaMinera {
  return !!zona && (ZONAS_VALIDAS as string[]).includes(zona);
}

export default function NoticiasZona() {
  const { zona } = useParams();
  const zonaValida = esZonaValida(zona) ? zona : undefined;

  useEffect(() => {
    trackPageView(`/reporte/zona/${zona ?? ""}`);
  }, [zona]);

  if (!zonaValida) {
    return (
      <div className="k2-landing min-h-screen flex items-center justify-center p-6 bg-background">
        <Card className="k2-tech-card max-w-md w-full">
          <CardContent className="p-8 text-center space-y-2">
            <h1 className="text-xl font-semibold">Zona no encontrada</h1>
            <p className="text-sm text-muted-foreground">El enlace no corresponde a ninguna zona minera válida (norte, centro o sur).</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <PublicReportShell
      eyebrow="Inteligencia de riesgo · Sector minero"
      titulo={`K2 · Reporte de Riesgo · ${ZONA_LABEL[zonaValida]}`}
      portada={<PortadaReporte backgroundImage={portadaBg} periodo="Agosto 2026" />}
    >
      <Card className="border-dashed border-border/70 bg-card/60">
        <CardContent className="p-3 text-xs text-muted-foreground">
          Reporte de referencia de la {ZONA_LABEL[zonaValida]} — regiones: {ZONA_REGIONES[zonaValida].join(", ")}. Contenido de ejemplo para revisión del analista antes del envío.
        </CardContent>
      </Card>

      <NoticiasZonaList zona={zonaValida} />
    </PublicReportShell>
  );
}
