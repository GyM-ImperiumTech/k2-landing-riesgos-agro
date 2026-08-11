import { Separator } from "@/components/ui/separator";
import { SimpleMap } from "@/components/k2/SimpleMap";
import { NoticiaCard } from "@/components/k2/NoticiaCard";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import { noticiasPorZona, noticiasGlobales, analisisPorZona } from "@/data/contenidoReporteMineria";
import type { ZonaMinera } from "@/types/k2";
import { Newspaper, Globe2, MapPinned, TrendingUp, type LucideIcon } from "lucide-react";

// Regiones con actividad reportada realmente (derivadas de las noticias de
// cada zona), no todas las regiones del país — así el mapa distingue dónde
// hay actividad reportada de dónde no.
const REGIONES_CON_ACTIVIDAD = Array.from(
  new Set(
    Object.values(noticiasPorZona)
      .flat()
      .map((n) => n.region)
      .filter((r): r is string => Boolean(r)),
  ),
);

export function NoticiasZonaList({ zona, subtituloNoticias }: {
  zona: ZonaMinera;
  subtituloNoticias?: string;
}) {
  const noticiasZona = noticiasPorZona[zona];

  return (
    <>
      {/* (a) Noticias personalizadas de la zona */}
      <Section icon={Newspaper} title={`Noticias de ${ZONA_LABEL[zona]}`} subtitle={subtituloNoticias}>
        <div className="space-y-3">
          {noticiasZona.map((n, i) => <NoticiaCard key={i} noticia={n} />)}
        </div>
      </Section>

      <Separator className="bg-border/60" />

      {/* (b) Mapa de riesgo de noticias a nivel nacional */}
      <Section icon={MapPinned} title="Mapa de riesgo nacional" subtitle="Zonas con actividad reportada en todo el país, no solo la de su operación">
        <SimpleMap active={REGIONES_CON_ACTIVIDAD} zona={zona} className="h-auto" />
      </Section>

      <Separator className="bg-border/60" />

      {/* (c) Noticias relevantes a nivel global */}
      <Section icon={Globe2} title="Panorama global" subtitle="Noticias internacionales con posible impacto en el sector minero">
        <div className="space-y-3">
          {noticiasGlobales.map((n, i) => <NoticiaCard key={i} noticia={n} />)}
        </div>
      </Section>

      <Separator className="bg-border/60" />

      {/* (d) Breve análisis o proyecciones */}
      <Section icon={TrendingUp} title="Análisis y proyección" subtitle={`Lectura de K2 para ${ZONA_LABEL[zona]}`}>
        <p className="text-sm leading-relaxed">{analisisPorZona[zona]}</p>
      </Section>
    </>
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
