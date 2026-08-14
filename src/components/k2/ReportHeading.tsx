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
  align = "left",
  tone = "accent",
  className,
}: {
  lineOne: string;
  lineTwo?: string;
  align?: "left" | "center";
  /** `alerta` pinta la primera linea en rojo critico, para secciones de alerta. */
  tone?: "accent" | "alerta";
  className?: string;
}) {
  const centrado = align === "center";
  const esAlerta = tone === "alerta";

  return (
    <div className={cn(centrado && "text-center", className)}>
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
    </div>
  );
}
