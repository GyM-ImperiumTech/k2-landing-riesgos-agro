import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { NoticiasZonaList } from "@/components/reporte/NoticiasZonaList";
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

  const regionesNacionales = useMemo(
    () => Object.values(ZONA_REGIONES).flat(),
    [],
  );

  if (!zonaValida) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-muted/30">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-2">
            <h1 className="text-xl font-semibold">Zona no encontrada</h1>
            <p className="text-sm text-muted-foreground">El enlace no corresponde a ninguna zona minera válida (norte, centro o sur).</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-sidebar text-sidebar-foreground py-6 px-6">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto" />
          <div>
            <div className="font-semibold text-white">K2 · Reporte de Riesgo</div>
            <div className="text-xs text-sidebar-foreground/70">{ZONA_LABEL[zonaValida]}</div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-6 md:p-10 space-y-6">
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="p-3 text-xs text-muted-foreground">
            Reporte de referencia de la {ZONA_LABEL[zonaValida]} — regiones: {ZONA_REGIONES[zonaValida].join(", ")}. Contenido de ejemplo para revisión del analista antes del envío.
          </CardContent>
        </Card>

        <NoticiasZonaList zona={zonaValida} regionesNacionales={regionesNacionales} />

        <div className="pt-2 text-center text-xs text-muted-foreground border-t">
          <p className="pt-4">Reporte elaborado por el equipo de inteligencia de K2 Seguridad y Resguardo.</p>
        </div>
      </main>
    </div>
  );
}
