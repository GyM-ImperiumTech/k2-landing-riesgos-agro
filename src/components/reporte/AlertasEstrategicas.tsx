import { ReportHeading } from "@/components/k2/ReportHeading";
import { NoticiaHeroCarousel } from "@/components/reporte/NoticiaHeroCarousel";
import { FullBleed } from "@/components/reporte/FullBleed";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import type { NoticiaReporte, ZonaMinera } from "@/types/k2";

/**
 * 01 · RADAR REGIONAL — las noticias relevantes de la zona en el carrusel
 * aprobado: la foto de la noticia activa ocupa todo el cuadro y su detalle
 * completo (más Lectura K2, amenazas y fuente) se lee en el propio slide.
 * El encabezado va en rojo por tratarse del bloque de alerta.
 */
export function AlertasEstrategicas({
  alertas,
  bajada,
  zona,
}: {
  alertas: NoticiaReporte[];
  /** Bajada literal del documento, ej. "4 acontecimientos relevantes en la Zona Norte". */
  bajada?: string;
  zona?: ZonaMinera;
}) {
  return (
    <>
      <ReportHeading
        numero="01"
        lineOne="Radar Regional"
        align="center"
        tone="alerta"
        subtitulo={bajada ?? `${alertas.length} acontecimientos relevantes`}
      />

      <FullBleed>
        <NoticiaHeroCarousel
          noticias={alertas}
          etiqueta="Radar regional"
          radar="regional"
          zona={zona}
        />
      </FullBleed>
    </>
  );
}
