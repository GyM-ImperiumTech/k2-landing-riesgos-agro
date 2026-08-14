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
  zona,
}: {
  alertas: NoticiaReporte[];
  zona?: ZonaMinera;
}) {
  return (
    <>
      <ReportHeading
        numero="01"
        lineOne="Radar Regional"
        align="center"
        tone="alerta"
        // El conteo sale de los datos, no fijo: si el analista suma o quita
        // una noticia, la bajada sigue siendo cierta.
        subtitulo={`${alertas.length} ${
          alertas.length === 1 ? "noticia relevante" : "noticias relevantes"
        }${zona ? ` de la ${ZONA_LABEL[zona]}` : " de la zona"}`}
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
