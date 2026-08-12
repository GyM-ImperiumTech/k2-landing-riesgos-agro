import { SimpleMap } from "@/components/k2/SimpleMap";
import { NoticiaCard } from "@/components/k2/NoticiaCard";
import { NoticiaTable } from "@/components/reporte/NoticiaTable";
import { ThreatTypes } from "@/components/reporte/ThreatTypes";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { DashedStat } from "@/components/k2/DashedStat";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import { noticiasPorZona, noticiasGlobales, analisisPorZona } from "@/data/contenidoReporteMineria";
import type { Priority, ZonaMinera } from "@/types/k2";
import { Globe2, type LucideIcon } from "lucide-react";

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

function contarPorSeveridad(prioridades: Priority[]) {
  return prioridades.reduce(
    (acc, p) => ({ ...acc, [p]: acc[p] + 1 }),
    { P1: 0, P2: 0, P3: 0, P4: 0 } as Record<Priority, number>,
  );
}

export function NoticiasZonaList({ zona, subtituloNoticias }: {
  zona: ZonaMinera;
  subtituloNoticias?: string;
}) {
  const noticiasZona = noticiasPorZona[zona];
  const conteo = contarPorSeveridad(noticiasZona.map((n) => n.prioridad));

  return (
    <>
      {/* (a) Panorama de riesgo — analisis + estadisticas reales por severidad */}
      <section>
        <ReportHeading lineOne="Panorama de Riesgo" />
        <p className="mt-3 text-sm leading-relaxed text-white/90">{analisisPorZona[zona]}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <DashedStat priority="P1" value={String(conteo.P1)} label="incidentes en nivel crítico" />
          <DashedStat priority="P2" value={String(conteo.P2)} label="incidentes en nivel alto" />
          <DashedStat priority="P3" value={String(conteo.P3)} label="incidentes en nivel medio" />
        </div>
      </section>

      <div className="cyan-divider" />

      {/* (b) Mapa de riesgo a nivel nacional */}
      <section>
        <ReportHeading lineOne="Zonas de Riesgo Activo" lineTwo="Minería Perú" />
        <p className="mt-2 text-xs text-muted-foreground">Zonas con actividad reportada en todo el país, no solo la de su operación.</p>
        <SimpleMap active={REGIONES_CON_ACTIVIDAD} zona={zona} className="mt-4 h-auto" />
      </section>

      <div className="cyan-divider" />

      {/* (c) Tipos de amenaza — contenido sectorial fijo */}
      <section>
        <ReportHeading lineOne="¿Qué tipo de amenazas" lineTwo="enfrenta su operación?" />
        <div className="mt-4">
          <ThreatTypes />
        </div>
      </section>

      <div className="cyan-divider" />

      {/* (d) Incidentes registrados de la zona, en tabla */}
      <section>
        <ReportHeading lineOne="Incidentes Registrados" lineTwo={subtituloNoticias ?? ZONA_LABEL[zona]} />
        <div className="mt-4">
          <NoticiaTable noticias={noticiasZona} />
        </div>
      </section>

      <div className="cyan-divider" />

      {/* (e) Noticias relevantes a nivel global */}
      <Section icon={Globe2} title="Panorama global" subtitle="Noticias internacionales con posible impacto en el sector minero">
        <div className="space-y-3">
          {noticiasGlobales.map((n, i) => <NoticiaCard key={i} noticia={n} />)}
        </div>
      </Section>
    </>
  );
}

function Section({ icon: Icon, title, subtitle, children }: { icon: LucideIcon; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-start gap-2.5">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent ring-1 ring-accent/20">
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div>
          <div className="text-sm font-semibold text-white">{title}</div>
          {subtitle && <div className="mt-0.5 text-xs text-muted-foreground">{subtitle}</div>}
        </div>
      </div>
      {children}
    </section>
  );
}
