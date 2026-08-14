import type { ReactNode } from "react";
import { SimpleMap, type ResaltadoMapa } from "@/components/k2/SimpleMap";
import { NoticiaZonaBloque, NoticiaMundialCard } from "@/components/reporte/NoticiaZonaCard";
import { PanoramaRiesgo } from "@/components/reporte/PanoramaRiesgo";
import { AlertasEstrategicas } from "@/components/reporte/AlertasEstrategicas";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import {
  noticiasPorZona,
  noticiasGlobales,
  analisisPorZona,
  recomendacionesSeguridad,
  panoramaPorZona,
  alertasPorZona,
} from "@/data/contenidoReporteMineria";
import type { NoticiaReporte, Priority, ZonaMinera } from "@/types/k2";

const RANGO_PRIORIDAD: Record<Priority, number> = { P1: 0, P2: 1, P3: 2, P4: 3 };
const ZONAS: ZonaMinera[] = ["norte", "centro", "sur"];

function top2PorZona(z: ZonaMinera): NoticiaReporte[] {
  return [...noticiasPorZona[z]].sort((a, b) => RANGO_PRIORIDAD[a.prioridad] - RANGO_PRIORIDAD[b.prioridad]).slice(0, 2);
}

// Rompe el ancho limitado de la columna de contenido (max-w-3xl) sin llegar
// a ocupar toda la pantalla en monitores grandes — evita que el mapa o los
// bloques de noticias se vean desproporcionados.
function FullBleed({ children, maxWidth }: { children: ReactNode; maxWidth: number }) {
  return (
    <div className="relative left-1/2 mt-4 -translate-x-1/2" style={{ width: "100vw", maxWidth }}>
      {children}
    </div>
  );
}

export function NoticiasZonaList({ zona, subtituloNoticias }: {
  zona: ZonaMinera;
  subtituloNoticias?: string;
}) {
  const noticiasZona = noticiasPorZona[zona];

  const nacional = ZONAS.flatMap((z) => top2PorZona(z).map((n) => ({ ...n, zona: z })));
  const resaltados: ResaltadoMapa[] = nacional
    .filter((n) => n.region)
    .map((n) => ({ region: n.region!, prioridad: n.prioridad, titulo: n.titulo, zona: n.zona }));

  return (
    <>
      {/* Panorama de Riesgo — resumen ejecutivo + noticia más relevante */}
      <FullBleed maxWidth={1100}>
        <PanoramaRiesgo panorama={panoramaPorZona[zona]} />
      </FullBleed>

      <div className="cyan-divider" />

      {/* Alertas estratégicas del entorno — 4 noticias clave del mes */}
      <FullBleed maxWidth={1100}>
        <AlertasEstrategicas alertas={alertasPorZona[zona]} />
      </FullBleed>

      <div className="cyan-divider" />

      {/* 1 — ¿Qué está pasando a tu alrededor? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a tu alrededor?" />
        <p className="mt-2 text-xs text-muted-foreground">{subtituloNoticias ?? `Lo más relevante para la operación en ${ZONA_LABEL[zona]}`}</p>
        <FullBleed maxWidth={1100}>
          <div className="flex flex-col gap-3 overflow-hidden rounded-lg border border-border/40">
            {noticiasZona.map((n, i) => <NoticiaZonaBloque key={i} noticia={n} index={i} />)}
          </div>
        </FullBleed>
      </section>

      <div className="cyan-divider" />

      {/* 2 — ¿Qué está pasando a nivel nacional? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a nivel nacional?" />
        <p className="mt-2 text-xs text-muted-foreground">Las noticias más relevantes de cada zona minera del país, no solo la de su operación.</p>
        <FullBleed maxWidth={1440}>
          <SimpleMap resaltados={resaltados} zona={zona} />
        </FullBleed>
      </section>

      <div className="cyan-divider" />

      {/* 3 — ¿Qué está pasando a nivel mundial? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a nivel mundial?" />
        <p className="mt-2 text-xs text-muted-foreground">Noticias internacionales con posible impacto en el sector minero.</p>
        <FullBleed maxWidth={1100}>
          <div className="grid gap-4 sm:grid-cols-3">
            {noticiasGlobales.map((n, i) => <NoticiaMundialCard key={i} noticia={n} />)}
          </div>
        </FullBleed>
      </section>

      <div className="cyan-divider" />

      {/* 4 — Proyecciones y recomendaciones */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="Proyecciones y" lineTwo="recomendaciones" />
        <p className="mt-3 text-sm leading-relaxed text-white/90">{analisisPorZona[zona]}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-white/90">
          {recomendacionesSeguridad.map((r, i) => (
            <li key={i} className="flex gap-2"><span className="text-accent">·</span><span>{r}</span></li>
          ))}
        </ul>
      </section>
    </>
  );
}
