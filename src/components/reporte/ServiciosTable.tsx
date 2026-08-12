const SERVICIOS = [
  { servicio: "Vigilancia armada 24/7", descripcion: "Personal acreditado SUCAMEC en planta, campamento y perímetro. Protocolo de respuesta ante invasión en < 15 min." },
  { servicio: "Resguardo de personal clave", descripcion: "Escoltas para gerentes, supervisores y personal en zonas de alto riesgo. Vehículos blindados disponibles." },
  { servicio: "Traslado de valores", descripcion: "Transporte seguro de mineral concentrado, efectivo y documentación crítica bajo cadena de custodia certificada." },
  { servicio: "Inteligencia preventiva", descripcion: "Monitoreo de señales tempranas de conflicto social. Reportes periódicos adaptados a la zona de operación." },
];

// "Protección especializada para operaciones críticas" — tabla de servicios
// fija, igual a la de la plantilla oficial de reportes K2.
export function ServiciosTable() {
  return (
    <div className="overflow-x-auto rounded-md border border-border/40">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <thead>
          <tr style={{ backgroundColor: "#293D4A" }}>
            <th className="w-56 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-white">Servicio</th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-white">Descripción</th>
          </tr>
        </thead>
        <tbody>
          {SERVICIOS.map((s, i) => (
            <tr key={s.servicio} className={i % 2 === 0 ? "bg-white" : "bg-[#F3F4F6]"}>
              <td className="px-4 py-3 align-top font-semibold text-[#1F2937]">{s.servicio}</td>
              <td className="px-4 py-3 align-top text-[#4B5563]">{s.descripcion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
