import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { NoticiasZonaList } from "@/components/reporte/NoticiasZonaList";
import { getProspecto, ZONA_LABEL, ZONA_REGIONES } from "@/data/prospectosMineria";
import { recomendacionesSeguridad } from "@/data/contenidoReporteMineria";
import { trackPageView } from "@/lib/analytics";
import { ShieldCheck, type LucideIcon } from "lucide-react";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

export default function ReporteProspecto() {
  const { prospectoId } = useParams();
  const prospecto = prospectoId ? getProspecto(prospectoId) : undefined;

  useEffect(() => {
    trackPageView(`/reporte/${prospectoId ?? ""}`);
  }, [prospectoId]);

  const regionesNacionales = useMemo(
    () => Object.values(ZONA_REGIONES).flat(),
    [],
  );

  if (!prospecto) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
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
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar text-sidebar-foreground">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-6 py-7">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto md:h-14" />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              Inteligencia de riesgo · Sector minero
            </div>
            <div className="mt-0.5 text-lg font-semibold text-white">K2 · Reporte de Riesgo</div>
            <div className="text-xs text-sidebar-foreground/70">{prospecto.empresa} · {ZONA_LABEL[prospecto.zona]}</div>
          </div>
        </div>
        <div className="h-px bg-gradient-to-r from-primary/70 via-primary/10 to-transparent" />
      </header>

      <main className="max-w-3xl mx-auto p-6 md:p-10 space-y-6">
        <Card className="border-dashed border-border/70 bg-card/60">
          <CardContent className="p-3 text-xs text-muted-foreground">
            Reporte de referencia preparado para {prospecto.empresa} — operación en {prospecto.region}. Contenido de ejemplo para revisión del analista antes del envío.
          </CardContent>
        </Card>

        <NoticiasZonaList
          zona={prospecto.zona}
          subtituloNoticias={`Relevantes para la operación en ${prospecto.region}`}
          regionesNacionales={regionesNacionales}
        />

        <Separator className="bg-border/60" />

        {/* (e) Recomendaciones de seguridad */}
        <Section icon={ShieldCheck} title="Recomendaciones de seguridad">
          <ul className="space-y-1.5 text-sm">
            {recomendacionesSeguridad.map((r, i) => (
              <li key={i} className="flex gap-2"><span className="text-primary">·</span><span>{r}</span></li>
            ))}
          </ul>
        </Section>

        {/* Cierre breve, sin invitación a agendar reunión ni a conocer servicios */}
        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border/60">
          <p className="pt-4">Reporte elaborado por el equipo de inteligencia de K2 Seguridad y Resguardo.</p>
        </div>
      </main>
    </div>
  );
}

function Section({ icon: Icon, title, subtitle, children }: { icon: LucideIcon; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-start gap-2.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-primary/20">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">{title}</div>
          {subtitle && <div className="mt-0.5 text-xs text-muted-foreground">{subtitle}</div>}
        </div>
      </div>
      {children}
    </section>
  );
}
