import { ChevronMark } from "@/components/k2/ChevronMark";
import { cn } from "@/lib/utils";

// Encabezado de dos líneas de la plantilla oficial: primera línea en cian,
// segunda en blanco flanqueada por chevrones — patrón repetido en cada
// sección del "Reporte de Riesgo Sectorial".
export function ReportHeading({
  lineOne,
  lineTwo,
  align = "left",
  unaLinea = false,
  className,
}: {
  lineOne: string;
  lineTwo?: string;
  align?: "left" | "center";
  /** Rinde ambas partes en un solo renglón, con los chevrones al final. */
  unaLinea?: boolean;
  className?: string;
}) {
  const centrado = align === "center";

  if (unaLinea && lineTwo) {
    return (
      <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", centrado && "justify-center", className)}>
        <ChevronMark />
        <h2 className="text-2xl font-extrabold tracking-tight text-accent md:text-3xl">
          {lineOne} <span className="text-white">{lineTwo}</span>
        </h2>
        <ChevronMark flip />
      </div>
    );
  }

  return (
    <div className={cn(centrado && "text-center", className)}>
      <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-accent">{lineOne}</h2>
      {lineTwo && (
        <div className={cn("mt-1 flex items-center gap-3", centrado && "justify-center")}>
          <ChevronMark />
          <span className="text-xl md:text-2xl font-semibold tracking-tight text-white">{lineTwo}</span>
          <ChevronMark flip />
        </div>
      )}
    </div>
  );
}
