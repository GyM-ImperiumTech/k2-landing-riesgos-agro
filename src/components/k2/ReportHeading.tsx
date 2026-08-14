import { ChevronMark } from "@/components/k2/ChevronMark";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import { cn } from "@/lib/utils";

// Encabezado de seccion, unico formato para todo el reporte: primera linea en
// cian (o rojo si la seccion es una alerta), segunda en blanco flanqueada por
// chevrones. Todas las secciones lo usan centrado, para que compartan eje,
// tamano y peso — ver el log de CLAUDE.md del 2026-08-14.
export function ReportHeading({
  lineOne,
  lineTwo,
  numero,
  subtitulo,
  align = "left",
  tone = "accent",
  className,
}: {
  lineOne: string;
  lineTwo?: string;
  /** Numero del bloque del reporte, ej. "01". Se muestra como antetitulo. */
  numero?: string;
  /** Bajada breve, en gris atenuado y un cuerpo mas chico que el titulo. */
  subtitulo?: string;
  align?: "left" | "center";
  /** `alerta` pinta la primera linea en rojo critico, para secciones de alerta. */
  tone?: "accent" | "alerta";
  className?: string;
}) {
  const centrado = align === "center";
  const esAlerta = tone === "alerta";
  const colorTono = esAlerta ? REPORT_SEVERITY.P1.border : undefined;

  return (
    <div className={cn(centrado && "text-center", className)}>
      {numero && (
        <div
          className={cn("mb-1.5 flex items-center gap-2.5", centrado && "justify-center", !esAlerta && "text-accent")}
          style={colorTono ? { color: colorTono } : undefined}
        >
          <span aria-hidden className="h-px w-7 bg-current opacity-60" />
          <span className="text-xs font-bold tracking-[0.32em]">{numero}</span>
        </div>
      )}
      <h2
        className={cn("text-2xl font-extrabold tracking-tight md:text-3xl", !esAlerta && "text-accent")}
        style={esAlerta ? { color: REPORT_SEVERITY.P1.border } : undefined}
      >
        {lineOne}
      </h2>
      {lineTwo && (
        <div className={cn("mt-1 flex items-center gap-3", centrado && "justify-center")}>
          <ChevronMark tone={tone} />
          <span className="text-xl font-semibold tracking-tight text-white md:text-2xl">{lineTwo}</span>
          <ChevronMark flip tone={tone} />
        </div>
      )}
      {subtitulo && <p className="mt-2 text-xs text-muted-foreground sm:text-sm">{subtitulo}</p>}
    </div>
  );
}
