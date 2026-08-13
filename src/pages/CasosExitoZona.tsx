import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { PublicReportShell } from "@/components/reporte/PublicReportShell";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import { casosExitoPorZona } from "@/data/casosExitoMineria";
import { trackPageView } from "@/lib/analytics";
import type { ZonaMinera } from "@/types/k2";

const ZONAS_VALIDAS: ZonaMinera[] = ["norte", "centro", "sur"];

function esZonaValida(zona: string | undefined): zona is ZonaMinera {
  return !!zona && (ZONAS_VALIDAS as string[]).includes(zona);
}

// Plantilla de caso de exito: una historia real (o de referencia) de como
// K2 anticipo o resolvio un riesgo en la zona, con resultados concretos.
export default function CasosExitoZona() {
  const { zona } = useParams();
  const zonaValida = esZonaValida(zona) ? zona : undefined;

  useEffect(() => {
    trackPageView(`/reporte/casos-exito/${zona ?? ""}`);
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

  const caso = casosExitoPorZona[zonaValida][0];

  return (
    <PublicReportShell
      eyebrow="Casos de éxito · Sector minero"
      titulo={`K2 · Caso de éxito en ${ZONA_LABEL[zonaValida]}`}
      subtitulo={`${caso.empresa} · ${caso.region}`}
    >
      <section className="k2-fade-up">
        <ReportHeading lineOne="Cómo lo resolvimos" lineTwo={ZONA_LABEL[zonaValida]} />

        <div className="mt-5 space-y-5">
          <p className="text-base leading-relaxed text-white/90">{caso.resumen}</p>

          <div className="cyan-divider max-w-xs" />

          <div>
            <p className="eyebrow mb-3">Resultados</p>
            <ul className="space-y-2.5">
              {caso.resultados.map((r, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-white/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </PublicReportShell>
  );
}
