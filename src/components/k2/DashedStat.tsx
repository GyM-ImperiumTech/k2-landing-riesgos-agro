import type { Priority } from "@/types/k2";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";

// Tarjeta de estadística con borde punteado por severidad, tal como en
// "Alertas estratégicas del entorno" de la plantilla oficial de reportes.
export function DashedStat({
  priority,
  value,
  label,
}: {
  priority: Priority;
  value: string;
  label: string;
}) {
  const tone = REPORT_SEVERITY[priority];
  return (
    <div>
      <span
        className="inline-block rounded px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"
        style={{ border: `1px solid ${tone.border}`, color: tone.border }}
      >
        {priorityLabel[priority]}
      </span>
      <div
        className="mt-2 flex items-center gap-3 rounded-md px-4 py-3"
        style={{ border: `1.5px dashed ${tone.border}` }}
      >
        <span className="text-3xl font-extrabold text-accent shrink-0">{value}</span>
        <span className="text-sm text-white/90">{label}</span>
      </div>
    </div>
  );
}
