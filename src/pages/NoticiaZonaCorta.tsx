import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { PublicReportShell } from "@/components/reporte/PublicReportShell";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import { radarRegionalPorZona } from "@/data/reporteRiesgoMineria";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import { trackPageView } from "@/lib/analytics";
import type { ZonaMinera } from "@/types/k2";

const ZONAS_VALIDAS: ZonaMinera[] = ["norte", "centro", "sur"];

function esZonaValida(zona: string | undefined): zona is ZonaMinera {
  return !!zona && (ZONAS_VALIDAS as string[]).includes(zona);
}

// Plantilla corta: una sola noticia destacada por zona, pensada para
// compartir puntualmente (no el reporte completo de zona).
export default function NoticiaZonaCorta() {
  const { zona } = useParams();
  const zonaValida = esZonaValida(zona) ? zona : undefined;

  useEffect(() => {
    trackPageView(`/reporte/noticia/${zona ?? ""}`);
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

  const noticia = radarRegionalPorZona[zonaValida][0];
  const tone = REPORT_SEVERITY[noticia.prioridad];

  return (
    <PublicReportShell
      eyebrow="Inteligencia de riesgo · Sector minero"
      titulo={`K2 · Noticia de ${ZONA_LABEL[zonaValida]}`}
    >
      <section className="k2-fade-up">
        <ReportHeading lineOne="Alerta puntual" lineTwo={ZONA_LABEL[zonaValida]} />

        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-block rounded px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"
              style={{ border: `1px solid ${tone.border}`, color: tone.border }}
            >
              {noticia.nivelEtiqueta ?? priorityLabel[noticia.prioridad]}
            </span>
            <span className="text-xs text-muted-foreground">
              {/* La fecha viene ya redactada del documento editorial. */}
              {[noticia.region, noticia.lugar, noticia.fecha].filter(Boolean).join(" · ")}
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">{noticia.titulo}</h1>

          <div className="cyan-divider max-w-xs" />

          <p className="text-base leading-relaxed text-white/90">{noticia.resumen}</p>

          <p className="text-xs text-muted-foreground">Fuente: {noticia.fuente}</p>
        </div>
      </section>
    </PublicReportShell>
  );
}
