import somosParteGrupoHng from "@/assets/reporte-pdf/somos-parte-grupo-hng.png";
import certificaciones from "@/assets/reporte-pdf/certificaciones.png";
import numerosEmergencia from "@/assets/reporte-pdf/numeros-emergencia.png";

// Piezas recortadas directamente de la plantilla oficial "Reporte de Riesgo
// Sectorial" (certificaciones ISO/SUCAMEC y números de emergencia son
// activos gráficos reales de K2, no se recrean desde cero).
export function ReportCertifications() {
  return (
    <div className="rounded-md bg-[#293D4A] px-4 py-3">
      <img src={certificaciones} alt="Certificaciones ISO 9001, ISO 45001, ISO 14001, IQNET, BASC, Perú Certification, DGAC y SUCAMEC" className="mx-auto h-auto max-w-full" />
    </div>
  );
}

export function ReportEmergencyNumbers() {
  return (
    <div className="rounded-md bg-[#293D4A] px-4 py-3">
      <img src={numerosEmergencia} alt="Números de emergencia: PNP 105, Policía de Carreteras 110, Bomberos 116, SAMU 106, EsSalud 117, Defensa Civil 115, MTC 119" className="mx-auto h-auto max-w-full" />
    </div>
  );
}

export function SomosParteGrupoHng({ className }: { className?: string }) {
  return <img src={somosParteGrupoHng} alt="Somos parte del Grupo HNG" className={className ?? "h-9 w-auto opacity-90"} />;
}
