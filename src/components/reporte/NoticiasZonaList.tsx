import { Separator } from "@/components/ui/separator";
import { SimpleMap } from "@/components/k2/SimpleMap";
import { NoticiaCard } from "@/components/k2/NoticiaCard";
import { ZONA_LABEL, ZONA_REGIONES } from "@/data/prospectosMineria";
import { noticiasPorZona, noticiasGlobales, analisisPorZona } from "@/data/contenidoReporteMineria";
import type { ZonaMinera } from "@/types/k2";
import { Newspaper, Globe2, MapPinned, TrendingUp, type LucideIcon } from "lucide-react";

export function NoticiasZonaList({ zona, subtituloNoticias, regionesNacionales }: {
  zona: ZonaMinera;
  subtituloNoticias?: string;
  regionesNacionales: string[];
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

      <Separator />

      {/* (b) Mapa de riesgo de noticias a nivel nacional */}
      <Section icon={MapPinned} title="Mapa de riesgo nacional" subtitle="Zonas con actividad reportada en todo el país, no solo la de su operación">
        <SimpleMap active={regionesNacionales} className="h-56" />
        <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
          {(Object.keys(ZONA_LABEL) as (keyof typeof ZONA_LABEL)[]).map((z) => (
            <div key={z} className={`rounded-md border p-2 ${z === zona ? "border-primary bg-primary/5" : "bg-card"}`}>
              <div className="font-semibold">{ZONA_LABEL[z]}{z === zona ? " (su zona)" : ""}</div>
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
      <Section icon={TrendingUp} title="Análisis y proyección" subtitle={`Lectura de K2 para ${ZONA_LABEL[zona]}`}>
        <p className="text-sm">{analisisPorZona[zona]}</p>
      </Section>
    </>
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
