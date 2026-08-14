import { REPORT_SEVERITY } from "@/lib/reportSeverity";

// Trío de chevrones (》》》) usado en la plantilla oficial de reportes K2
// para flanquear subtítulos. `flip` lo espeja para el lado derecho (《《《).
export function ChevronMark({
  flip = false,
  tone = "accent",
  className,
}: {
  flip?: boolean;
  tone?: "accent" | "alerta";
  className?: string;
}) {
  const stroke = tone === "alerta" ? REPORT_SEVERITY.P1.border : "hsl(var(--accent))";
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 20"
      className={`inline-block h-4 w-9 shrink-0 align-middle ${className ?? ""}`}
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
    >
      {[0, 14, 28].map((x) => (
        <path
          key={x}
          d={`M ${x},1 L ${x + 9},10 L ${x},19`}
          fill="none"
          stroke={stroke}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
