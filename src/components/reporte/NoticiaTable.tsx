import type { NoticiaReporte } from "@/types/k2";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";

// Tabla "Incidentes Registrados" — mismo formato de columnas (Fecha, Zona,
// Severidad, Descripción, Fuente) y encabezado en azul marino que la
// plantilla oficial de reportes de K2, en vez de tarjetas sueltas.
export function NoticiaTable({ noticias }: { noticias: NoticiaReporte[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border/40">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr style={{ backgroundColor: "#293D4A" }}>
            {["Fecha", "Zona", "Severidad", "Descripción", "Fuente"].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-white">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {noticias.map((n, i) => {
            const tone = REPORT_SEVERITY[n.prioridad];
            return (
              <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-[#F3F4F6]"}>
                <td className="whitespace-nowrap px-4 py-3 align-top text-[#1F2937]">
                  {new Date(n.fecha).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" })}
                </td>
                <td className="whitespace-nowrap px-4 py-3 align-top text-[#1F2937]">{n.region ?? "—"}</td>
                <td className="px-4 py-3 align-top">
                  <span
                    className="inline-block rounded px-2 py-0.5 text-[11px] font-bold uppercase"
                    style={{ border: `1px solid ${tone.border}`, color: tone.border }}
                  >
                    {priorityLabel[n.prioridad]}
                  </span>
                </td>
                <td className="px-4 py-3 align-top text-[#1F2937]">
                  <div className="font-semibold">{n.titulo}</div>
                  <div className="mt-0.5 text-[#4B5563]">{n.resumen}</div>
                </td>
                <td className="px-4 py-3 align-top text-[#4B5563]">{n.fuente}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
