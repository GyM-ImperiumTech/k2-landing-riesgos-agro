import { cn } from "@/lib/utils";
import { FullBleed, COLUMNA_HERO } from "@/components/reporte/FullBleed";
import { MapaZonasRiesgo } from "@/components/reporte/MapaZonasRiesgo";
import { NoticiaHeroCarousel } from "@/components/reporte/NoticiaHeroCarousel";
import { PanoramaRiesgo } from "@/components/reporte/PanoramaRiesgo";
import { AlertasEstrategicas } from "@/components/reporte/AlertasEstrategicas";
import { ProyeccionesRiesgo } from "@/components/reporte/ProyeccionesRiesgo";
import { ReportHeading } from "@/components/k2/ReportHeading";
import {
  noticiasGlobales,
  panoramaPorZona,
  alertasPorZona,
  proyeccionesPorZona,
  zonasRiesgoActivo,
  fuenteZonasRiesgoActivo,
} from "@/data/contenidoReporteMineria";
import type { ZonaMinera } from "@/types/k2";

export function NoticiasZonaList({ zona }: { zona: ZonaMinera }) {
  return (
    <>
      {/* Panorama de Riesgo — resumen ejecutivo + noticia más relevante */}
      <FullBleed maxWidth={1100}>
        <PanoramaRiesgo panorama={panoramaPorZona[zona]} />
      </FullBleed>

      <div className="cyan-divider" />

      {/* Alertas estratégicas del entorno — hero rotativo a sangre completa
          (la seccion maneja su propio FullBleed, no anidar otro aqui). */}
      <AlertasEstrategicas alertas={alertasPorZona[zona]} />

      <div className="cyan-divider" />

      {/* 2 — Zonas de Riesgo Activo (panorama nacional) */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="Zonas de Riesgo Activo" lineTwo="a nivel nacional" align="center" />
        <FullBleed maxWidth={1280}>
          <MapaZonasRiesgo zonas={zonasRiesgoActivo} fuente={fuenteZonasRiesgoActivo} />
        </FullBleed>
      </section>

      <div className="cyan-divider" />

      {/* 3 — ¿Qué está pasando a nivel mundial? */}
      <section className="k2-fade-up">
        {/* Encabezado centrado, mismo formato que las demás secciones. */}
        <FullBleed>
          <div className={cn(COLUMNA_HERO, "text-center")}>
            <ReportHeading lineOne="¿Qué está pasando" lineTwo="a nivel mundial?" align="center" />
            <p className="mt-2 text-xs text-muted-foreground">Noticias internacionales con posible impacto en el sector minero.</p>
          </div>
        </FullBleed>
        <FullBleed>
          <NoticiaHeroCarousel
            noticias={noticiasGlobales}
            etiqueta="Noticias internacionales"
            resaltarPalabraClave
          />
        </FullBleed>
      </section>

      <div className="cyan-divider" />

      {/* 4 — Proyecciones y recomendaciones: una fila por proyección, con su
          recomendación al costado. */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="Proyecciones y" lineTwo="recomendaciones" align="center" />
        <FullBleed maxWidth={1180}>
          <ProyeccionesRiesgo proyecciones={proyeccionesPorZona[zona]} />
        </FullBleed>
      </section>
    </>
  );
}
