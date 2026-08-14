import { cn } from "@/lib/utils";
import { NoticiaHeroCarousel } from "@/components/reporte/NoticiaHeroCarousel";
import { FullBleed, COLUMNA_HERO } from "@/components/reporte/FullBleed";
import type { NoticiaReporte } from "@/types/k2";

// Banda de título roja con sirena, como en la plantilla oficial.
function SirenaIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 44" className="h-6 w-7 shrink-0 sm:h-7 sm:w-8">
      {/* destellos */}
      {[
        "M6,6 L12,12",
        "M24,1 L24,8",
        "M42,6 L36,12",
        "M2,20 L9,20",
        "M46,20 L39,20",
      ].map((d) => (
        <path key={d} d={d} stroke="#FFD34D" strokeWidth="3" strokeLinecap="round" fill="none" />
      ))}
      {/* cúpula + base */}
      <path d="M13,34 a11,11 0 0 1 22,0 z" fill="#E23A32" />
      <rect x="9" y="34" width="30" height="7" rx="2" fill="#C9CDD2" />
    </svg>
  );
}

// "Alertas estratégicas del entorno" — las noticias clave del mes en un hero
// rotativo: la foto de la alerta activa ocupa todo el cuadro y su detalle
// completo se lee en el propio slide, sin popup.
export function AlertasEstrategicas({ alertas }: { alertas: NoticiaReporte[] }) {
  return (
    <section className="k2-fade-up">
      {/* El encabezado va en la misma columna que el texto del hero para que
          ambos arranquen en el mismo borde izquierdo. */}
      <FullBleed>
        <div className={cn(COLUMNA_HERO, "text-center")}>
          {/* La sirena va dentro de la banda para que el bloque sea una sola
              pieza y quede centrado de forma exacta. */}
          <h2 className="inline-flex items-center gap-2.5 rounded bg-[#D6201C] px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-white sm:gap-3 sm:px-5 sm:py-2.5 sm:text-lg md:text-xl">
            <SirenaIcon />
            Alertas estratégicas del entorno
          </h2>
        </div>
      </FullBleed>

      <FullBleed>
        <NoticiaHeroCarousel noticias={alertas} etiqueta="Alertas estratégicas del entorno" />
      </FullBleed>
    </section>
  );
}
