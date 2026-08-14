import type { ReactNode } from "react";
import { MapaZonasRiesgo } from "@/components/reporte/MapaZonasRiesgo";
import { NoticiaHeroCarousel } from "@/components/reporte/NoticiaHeroCarousel";
import { PanoramaRiesgo } from "@/components/reporte/PanoramaRiesgo";
import { AlertasEstrategicas } from "@/components/reporte/AlertasEstrategicas";
import { ReportHeading } from "@/components/k2/ReportHeading";
import {
  noticiasGlobales,
  analisisPorZona,
  recomendacionesSeguridad,
  panoramaPorZona,
  alertasPorZona,
  zonasRiesgoActivo,
  fuenteZonasRiesgoActivo,
} from "@/data/contenidoReporteMineria";
import type { ZonaMinera } from "@/types/k2";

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

export function NoticiasZonaList({ zona }: { zona: ZonaMinera }) {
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

      {/* 2 — Zonas de Riesgo Activo (panorama nacional) */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="Zonas de Riesgo Activo" lineTwo="Minería Perú" align="center" />
        <FullBleed maxWidth={1280}>
          <MapaZonasRiesgo zonas={zonasRiesgoActivo} fuente={fuenteZonasRiesgoActivo} />
        </FullBleed>
      </section>

      <div className="cyan-divider" />

      {/* 3 — ¿Qué está pasando a nivel mundial? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a nivel mundial?" />
        <p className="mt-2 text-xs text-muted-foreground">Noticias internacionales con posible impacto en el sector minero.</p>
        <FullBleed maxWidth={1100}>
          <NoticiaHeroCarousel
            noticias={noticiasGlobales}
            etiqueta="Noticias internacionales"
            resaltarPalabraClave
          />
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
