import { ReportHeading } from "@/components/k2/ReportHeading";
import { NoticiaHeroCarousel } from "@/components/reporte/NoticiaHeroCarousel";
import { FullBleed } from "@/components/reporte/FullBleed";
import type { NoticiaReporte } from "@/types/k2";

// "Alertas estratégicas del entorno" — las noticias clave del mes en un hero
// rotativo: la foto de la alerta activa ocupa todo el cuadro y su detalle
// completo se lee en el propio slide, sin popup. El encabezado usa el mismo
// formato que el resto de las secciones, en rojo por ser una alerta.
export function AlertasEstrategicas({ alertas }: { alertas: NoticiaReporte[] }) {
  return (
    <section className="k2-fade-up">
      <ReportHeading
        lineOne="Alertas estratégicas"
        lineTwo="del entorno"
        align="center"
        tone="alerta"
      />

      <FullBleed>
        <NoticiaHeroCarousel noticias={alertas} etiqueta="Alertas estratégicas del entorno" />
      </FullBleed>
    </section>
  );
}
