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
  MAPA_NOTA,
  MAPA_SUBTITULO,
  RADAR_INTERNACIONAL_BAJADA,
  lecturaRegionalPorZona,
  mapaRiesgo,
  metodologia,
  proyeccionesPorZona,
  radarInternacional,
  radarRegionalBajada,
  radarRegionalPorZona,
} from "@/data/reporteRiesgoMineria";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import type { ZonaMinera } from "@/types/k2";

/**
 * Cuerpo del Reporte de Riesgo Sectorial, en los bloques 01..05 y 07 (el 06,
 * Experiencia K2, lo aporta `PublicReportShell` a través de `K2CtaFooter`).
 *
 * VARÍA por zona: radar regional, lectura regional y proyecciones.
 * COMÚN a las tres: mapa nacional, radar internacional y metodología.
 */
export function NoticiasZonaList({ zona }: { zona: ZonaMinera }) {
  return (
    <>
      {/* 01 · RADAR REGIONAL — conserva el carrusel aprobado. */}
      <SeccionReporte id="radar-regional" numero="01" nombre="Radar regional" zona={zona}>
        <AlertasEstrategicas
          alertas={radarRegionalPorZona[zona]}
          bajada={radarRegionalBajada[zona]}
          zona={zona}
        />
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 02 · LECTURA REGIONAL K2 */}
      <SeccionReporte id="lectura-regional" numero="02" nombre="Lectura regional K2" zona={zona}>
        <ReportHeading
          numero="02"
          lineOne="Lectura Regional K2"
          subtitulo={`Interpretación consolidada de las señales observadas en la ${ZONA_LABEL[zona]}.`}
          align="center"
        />
        <FullBleed maxWidth={1180}>
          <LecturaRegional lectura={lecturaRegionalPorZona[zona]} />
        </FullBleed>
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 03 · MAPA DE RIESGO MINERO · PERÚ — panorama nacional (común). */}
      <SeccionReporte id="mapa-riesgo" numero="03" nombre="Mapa de riesgo minero Perú" zona={zona}>
        <ReportHeading
          numero="03"
          lineOne="Mapa de Riesgo Minero"
          lineTwo="Perú"
          subtitulo={MAPA_SUBTITULO}
          align="center"
        />
        <FullBleed maxWidth={1280}>
          <MapaZonasRiesgo zonas={mapaRiesgo} fuente={MAPA_NOTA} zona={zona} />
        </FullBleed>
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 04 · RADAR INTERNACIONAL — común a las tres zonas. */}
      <SeccionReporte id="radar-internacional" numero="04" nombre="Radar internacional" zona={zona}>
        <FullBleed>
          <div className={cn(COLUMNA_HERO, "text-center")}>
            <ReportHeading
              numero="04"
              lineOne="Radar Internacional"
              subtitulo={RADAR_INTERNACIONAL_BAJADA}
              align="center"
            />
          </div>
        </FullBleed>
        <FullBleed>
          <NoticiaHeroCarousel
            noticias={radarInternacional}
            etiqueta="Radar internacional"
            radar="internacional"
            zona={zona}
          />
        </FullBleed>
      </SeccionReporte>

      <div className="cyan-divider" />

      {/* 05 · PROYECCIONES Y RECOMENDACIONES — tendencia + recomendación K2. */}
      <SeccionReporte id="proyecciones" numero="05" nombre="Proyecciones y recomendaciones" zona={zona}>
        <ReportHeading numero="05" lineOne="Proyecciones y" lineTwo="recomendaciones" align="center" />
        <FullBleed maxWidth={1180}>
          <ProyeccionesRiesgo proyecciones={proyeccionesPorZona[zona]} />
        </FullBleed>
      </SeccionReporte>

      {/* 06 · EXPERIENCIA K2 y 07 · METODOLOGÍA los renderiza
          PublicReportShell después de este bloque, en ese orden. */}
    </>
  );
}

/**
 * 07 · METODOLOGÍA Y FUENTES. Vive fuera de `NoticiasZonaList` porque debe
 * quedar DESPUÉS del bloque 06 (Experiencia K2), que lo aporta el armazón: si
 * se renderizara junto al resto del cuerpo, el 07 saldría antes del 06.
 */
export function SeccionMetodologia({ zona }: { zona: ZonaMinera }) {
  return (
    <>
      <div className="cyan-divider" />
      <SeccionReporte id="metodologia" numero="07" nombre="Metodología y fuentes" zona={zona}>
        <ReportHeading numero="07" lineOne="Metodología y fuentes" align="center" />
        <FullBleed maxWidth={1100}>
          <MetodologiaFuentes metodologia={metodologia} />
        </FullBleed>
      </SeccionReporte>
    </>
  );
}
