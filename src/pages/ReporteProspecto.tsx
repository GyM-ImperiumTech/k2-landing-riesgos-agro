import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SimpleMap } from "@/components/k2/SimpleMap";
import { NoticiaCard } from "@/components/k2/NoticiaCard";
import { getProspecto } from "@/data/prospectosMineria";
import { ZONA_LABEL, ZONA_REGIONES } from "@/data/prospectosMineria";
import { noticiasPorZona, noticiasGlobales, analisisPorZona, recomendacionesSeguridad } from "@/data/contenidoReporteMineria";
import { trackPageView } from "@/lib/analytics";
import { ShieldCheck, Newspaper, Globe2, MapPinned, TrendingUp, type LucideIcon } from "lucide-react";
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
      <div className="min-h-screen flex items-center justify-center p-6 bg-muted/30">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-2">
            <h1 className="text-xl font-semibold">Reporte no encontrado</h1>
            <p className="text-sm text-muted-foreground">El enlace no corresponde a ningún reporte activo.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const noticiasZona = noticiasPorZona[prospecto.zona];

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-sidebar text-sidebar-foreground py-6 px-6">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto" />
          <div>
            <div className="font-semibold text-white">K2 · Reporte de Riesgo</div>
            <div className="text-xs text-sidebar-foreground/70">{prospecto.empresa} · {ZONA_LABEL[prospecto.zona]}</div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto p-6 md:p-10 space-y-6">
        <Card className="bg-muted/30 border-dashed">
          <CardContent className="p-3 text-xs text-muted-foreground">
            Reporte de referencia preparado para {prospecto.empresa} — operación en {prospecto.region}. Contenido de ejemplo para revisión del analista antes del envío.
          </CardContent>
        </Card>

        {/* (a) Noticias personalizadas de la zona de esta empresa */}
        <Section icon={Newspaper} title={`Noticias de ${ZONA_LABEL[prospecto.zona]}`} subtitle={`Relevantes para la operación en ${prospecto.region}`}>
          <div className="space-y-3">
            {noticiasZona.map((n, i) => <NoticiaCard key={i} noticia={n} />)}
          </div>
        </Section>

        <Separator />

        {/* (b) Mapa de riesgo de noticias a nivel nacional */}
        <Section icon={MapPinned} title="Mapa de riesgo nacional" subtitle="Zonas con actividad reportada en todo el país, no solo la de su operación">
          <SimpleMap active={regionesNacionales} className="h-56" />
          <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
            {(Object.keys(ZONA_LABEL) as (keyof typeof ZONA_LABEL)[]).map((z) => (
              <div key={z} className={`rounded-md border p-2 ${z === prospecto.zona ? "border-primary bg-primary/5" : "bg-card"}`}>
                <div className="font-semibold">{ZONA_LABEL[z]}{z === prospecto.zona ? " (su zona)" : ""}</div>
                <div className="text-muted-foreground">{ZONA_REGIONES[z].join(", ")}</div>
              </div>
            ))}
          </div>
        </Section>

        <Separator />

        {/* (c) Noticias relevantes a nivel global */}
        <Section icon={Globe2} title="Panorama global" subtitle="Noticias internacionales con posible impacto en el sector minero">
          <div className="space-y-3">
            {noticiasGlobales.map((n, i) => <NoticiaCard key={i} noticia={n} />)}
          </div>
        </Section>

        <Separator />

        {/* (d) Breve análisis o proyecciones */}
        <Section icon={TrendingUp} title="Análisis y proyección" subtitle={`Lectura de K2 para ${ZONA_LABEL[prospecto.zona]}`}>
          <p className="text-sm">{analisisPorZona[prospecto.zona]}</p>
        </Section>

        <Separator />

        {/* (e) Recomendaciones de seguridad */}
        <Section icon={ShieldCheck} title="Recomendaciones de seguridad">
          <ul className="space-y-1.5 text-sm">
            {recomendacionesSeguridad.map((r, i) => (
              <li key={i} className="flex gap-2"><span className="text-muted-foreground">·</span><span>{r}</span></li>
            ))}
          </ul>
        </Section>

        {/* Cierre breve, sin invitación a agendar reunión ni a conocer servicios */}
        <div className="pt-2 text-center text-xs text-muted-foreground border-t">
          <p className="pt-4">Reporte elaborado por el equipo de inteligencia de K2 Seguridad y Resguardo.</p>
        </div>
      </main>
    </div>
  );
}

function Section({ icon: Icon, title, subtitle, children }: { icon: LucideIcon; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-2.5">
        <div className="flex items-center gap-1.5 text-sm font-semibold">
          <Icon className="h-4 w-4 text-primary" /> {title}
        </div>
        {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
      </div>
      {children}
    </section>
  );
}
