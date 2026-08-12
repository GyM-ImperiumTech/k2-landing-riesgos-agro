import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { NoticiasZonaList } from "@/components/reporte/NoticiasZonaList";
import { ServiciosTable } from "@/components/reporte/ServiciosTable";
import { ReportCertifications, ReportEmergencyNumbers, SomosParteGrupoHng } from "@/components/reporte/ReportBrandFooter";
import { CornerBrackets } from "@/components/k2/CornerBrackets";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { ZONA_LABEL, ZONA_REGIONES } from "@/data/prospectosMineria";
import { trackPageView } from "@/lib/analytics";
import type { ZonaMinera } from "@/types/k2";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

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
    <div className="k2-landing relative min-h-screen bg-background">
      <CornerBrackets corner="top-right" />
      <CornerBrackets corner="bottom-left" />

      <header className="relative bg-background-elev text-foreground">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-6 py-7">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto md:h-14" />
          <div>
            <span className="eyebrow">Inteligencia de riesgo · Sector minero</span>
            <div className="mt-1.5 text-lg font-semibold text-white">K2 · Reporte de Riesgo · {ZONA_LABEL[zonaValida]}</div>
          </div>
        </div>
        <div className="cyan-divider" />
      </header>

      <main className="relative max-w-3xl mx-auto p-6 md:p-10 space-y-8">
        <Card className="border-dashed border-border/70 bg-card/60">
          <CardContent className="p-3 text-xs text-muted-foreground">
            Reporte de referencia de la {ZONA_LABEL[zonaValida]} — regiones: {ZONA_REGIONES[zonaValida].join(", ")}. Contenido de ejemplo para revisión del analista antes del envío.
          </CardContent>
        </Card>

        <NoticiasZonaList zona={zonaValida} />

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
