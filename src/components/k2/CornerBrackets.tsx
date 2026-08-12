// Motivo decorativo de esquina (marco de líneas en ángulo recto anidadas)
// tomado de la plantilla oficial "Reporte de Riesgo Sectorial" de K2.
// Puramente ornamental — aria-hidden.
const STEPS = 7;
const STEP_SIZE = 18;

function BracketPaths({ corner }: { corner: "top-right" | "bottom-left" }) {
  const paths = Array.from({ length: STEPS }, (_, i) => {
    const inset = i * STEP_SIZE;
    if (corner === "top-right") {
      // Esquina superior derecha: baja desde arriba, dobla hacia la izquierda.
      return `M ${140 - inset},0 L ${140 - inset},${inset} L 0,${inset}`;
    }
    // Esquina inferior izquierda: sube desde abajo, dobla hacia la derecha.
    return `M 0,${140 - inset} L ${inset},${140 - inset} L ${inset},140`;
  });
  return (
    <>
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </>
  );
}

export function CornerBrackets({
  corner,
  className,
}: {
  corner: "top-right" | "bottom-left";
  className?: string;
}) {
  const position = corner === "top-right" ? "top-0 right-0" : "bottom-0 left-0";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 140"
      className={`pointer-events-none absolute ${position} h-24 w-24 md:h-32 md:w-32 ${className ?? ""}`}
      style={{ stroke: "hsl(var(--k2-corner-motif))", fill: "none", strokeWidth: 1.4 }}
    >
      <BracketPaths corner={corner} />
    </svg>
  );
}
