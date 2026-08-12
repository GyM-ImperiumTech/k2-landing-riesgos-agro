import { ChevronMark } from "@/components/k2/ChevronMark";

// Encabezado de dos líneas de la plantilla oficial: primera línea en cian,
// segunda en blanco flanqueada por chevrones — patrón repetido en cada
// sección del "Reporte de Riesgo Sectorial".
export function ReportHeading({
  lineOne,
  lineTwo,
  className,
}: {
  lineOne: string;
  lineTwo?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-accent">{lineOne}</h2>
      {lineTwo && (
        <div className="mt-1 flex items-center gap-3">
          <ChevronMark />
          <span className="text-xl md:text-2xl font-semibold tracking-tight text-white">{lineTwo}</span>
          <ChevronMark flip />
        </div>
      )}
    </div>
  );
}
