// Los 5 servicios reales de K2, tal como aparecen en k2.com.pe/servicios
// (nombre y sub-puntos exactos del sitio, julio 2026).
const SERVICIOS = [
  {
    servicio: "Seguridad y Vigilancia",
    puntos: ["Control de pérdidas", "Control de accesos", "Control perimetral", "Protección de activos"],
  },
  {
    servicio: "Seguridad Personal",
    puntos: ["Resguardos personales", "Conductores defensivos", "Contra vigilancia"],
  },
  {
    servicio: "Servicios Especiales",
    puntos: ["Equipos de reacción", "Inteligencia", "Equipos antimotín"],
  },
  {
    servicio: "Consultoría y Prevención de Riesgos",
    puntos: ["Análisis de riesgos", "Análisis de vulnerabilidades", "Análisis integrado de seguridad", "Protocolos de reacción"],
  },
  {
    servicio: "Monitoreo de Centros de Control",
    puntos: ["Implementación de equipos tecnológicos", "Reporte y análisis de incidencias", "Sistema integrado de monitoreo digital"],
  },
];

// "Nuestros servicios" — tabla con los 5 servicios reales de K2
// (k2.com.pe/servicios), no contenido inventado.
export function ServiciosTable() {
  return (
    <div className="overflow-x-auto rounded-md border border-border/40">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr style={{ backgroundColor: "#293D4A" }}>
            <th className="w-56 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-white">Servicio</th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-white">Incluye</th>
          </tr>
        </thead>
        <tbody>
          {SERVICIOS.map((s, i) => (
            <tr key={s.servicio} className={i % 2 === 0 ? "bg-white" : "bg-[#F3F4F6]"}>
              <td className="px-4 py-3 align-top font-semibold text-[#1F2937]">{s.servicio}</td>
              <td className="px-4 py-3 align-top text-[#4B5563]">{s.puntos.join(" · ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
