import { cn } from "@/lib/utils";
import { FullBleed, COLUMNA_HERO } from "@/components/reporte/FullBleed";
import { MapaZonasRiesgo } from "@/components/reporte/MapaZonasRiesgo";
import { NoticiaHeroCarousel } from "@/components/reporte/NoticiaHeroCarousel";
import { AlertasEstrategicas } from "@/components/reporte/AlertasEstrategicas";
import { LecturaRegional } from "@/components/reporte/LecturaRegional";
import { ProyeccionesRiesgo } from "@/components/reporte/ProyeccionesRiesgo";
import { MetodologiaFuentes } from "@/components/reporte/MetodologiaFuentes";
import { SeccionReporte } from "@/components/reporte/SeccionReporte";
import { ReportHeading } from "@/components/k2/ReportHeading";
import {
  noticiasGlobales,
  alertasPorZona,
  lecturaRegionalPorZona,
  metodologiaReporte,
  proyeccionesPorZona,
  zonasRiesgoActivo,
  fuenteZonasRiesgoActivo,
} from "@/data/contenidoReporteMineria";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import type { ZonaMinera } from "@/types/k2";

/**
 * Cuerpo del Reporte de Riesgo Sectorial, en los bloques 01..05 y 07 (el 06,
 * Experiencia K2, lo aporta `PublicReportShell` a través de `K2CtaFooter`).
 *
 * Contenido VARIABLE por zona: radar regional, lectura regional, proyecciones.
 * Contenido COMÚN a las tres: mapa nacional, radar internacional, metodología.
 */
export function NoticiasZonaList({ zona }: { zona: ZonaMinera }) {
  const lectura = lecturaRegionalPorZona[zona];

  return (
    <>
      {/* 01 · RADAR REGIONAL — conserva el carrusel aprobado. */}
      <SeccionReporte id="radar-regional" numero="01" nombre="Radar regional" zona={zona}>
        <AlertasEstrategicas alertas={alertasPorZona[zona]} zona={zona} />
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 02 · LECTURA REGIONAL K2 — solo se muestra cuando la zona ya tiene su
          lectura cargada desde el documento editorial. */}
      {lectura && (
        <>
          <SeccionReporte id="lectura-regional" numero="02" nombre="Lectura regional K2" zona={zona}>
            <ReportHeading
              numero="02"
              lineOne="Lectura Regional K2"
              subtitulo={`Interpretación consolidada de las señales observadas en la ${ZONA_LABEL[zona]}.`}
              align="center"
            />
            <FullBleed maxWidth={1180}>
              <LecturaRegional lectura={lectura} />
            </FullBleed>
          </SeccionReporte>

          <div className="cyan-divider" />
        </>
      )}

      {/* 03 · MAPA DE RIESGO MINERO · PERÚ — panorama nacional (común). */}
      <SeccionReporte id="mapa-riesgo" numero="03" nombre="Mapa de riesgo minero Perú" zona={zona}>
        <ReportHeading
          numero="03"
          lineOne="Mapa de Riesgo Minero"
          lineTwo="Perú"
          subtitulo="Principales focos que estamos observando a nivel nacional."
          align="center"
        />
        <FullBleed maxWidth={1280}>
          <MapaZonasRiesgo zonas={zonasRiesgoActivo} fuente={fuenteZonasRiesgoActivo} zona={zona} />
        </FullBleed>
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 04 · RADAR INTERNACIONAL — mismo contenido para las tres zonas. */}
      <SeccionReporte id="radar-internacional" numero="04" nombre="Radar internacional" zona={zona}>
        <FullBleed>
          <div className={cn(COLUMNA_HERO, "text-center")}>
            <ReportHeading
              numero="04"
              lineOne="Radar Internacional"
              subtitulo="3 señales globales relevantes para operaciones mineras"
              align="center"
            />
          </div>
        </FullBleed>
        <FullBleed>
          <NoticiaHeroCarousel
            noticias={noticiasGlobales}
            etiqueta="Radar internacional"
            radar="internacional"
            zona={zona}
            resaltarPalabraClave
          />
        </FullBleed>
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 05 · PROYECCIONES Y RECOMENDACIONES — tendencia + recomendación K2. */}
      <SeccionReporte id="proyecciones" numero="05" nombre="Proyecciones y recomendaciones" zona={zona}>
        <ReportHeading
          numero="05"
          lineOne="Proyecciones y"
          lineTwo="recomendaciones"
          align="center"
        />
        <FullBleed maxWidth={1180}>
          <ProyeccionesRiesgo proyecciones={proyeccionesPorZona[zona]} />
        </FullBleed>
      </SeccionReporte>

      {/* 06 · EXPERIENCIA K2 lo renderiza PublicReportShell tras este bloque. */}

      {/* 07 · METODOLOGÍA Y FUENTES — cierre discreto, cuando esté cargada. */}
      {metodologiaReporte && (
        <>
          <div className="cyan-divider" />
          <SeccionReporte id="metodologia" numero="07" nombre="Metodología y fuentes" zona={zona}>
            <ReportHeading numero="07" lineOne="Metodología y fuentes" align="center" />
            <FullBleed maxWidth={1100}>
              <MetodologiaFuentes metodologia={metodologiaReporte} />
            </FullBleed>
          </SeccionReporte>
        </>
      )}
    </>
  );
}
