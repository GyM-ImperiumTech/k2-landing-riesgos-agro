import type { ZonaMinera } from "@/types/k2";

// ============================================================
// Casos de éxito de referencia por zona minera. Contenido placeholder:
// el equipo comercial reemplazará estos datos por casos reales de K2
// antes de usarlos en un envío o pantalla pública.
// ============================================================

export interface CasoExitoMineria {
  empresa: string;
  region: string;
  resumen: string;
  resultados: string[];
}

export const casosExitoPorZona: Record<ZonaMinera, CasoExitoMineria[]> = {
  norte: [
    {
      empresa: "Compañía Minera de referencia — Norte",
      region: "Cajamarca",
      resumen: "K2 anticipó un posible bloqueo en el corredor logístico de acceso a la operación, permitiendo activar una ruta alterna con 48 horas de anticipación.",
      resultados: [
        "Sin interrupción del transporte de insumos durante el paro regional.",
        "Reducción del tiempo de reacción del comité de crisis de 24 a 4 horas.",
      ],
    },
  ],
  centro: [
    {
      empresa: "Compañía Minera de referencia — Centro",
      region: "Junín",
      resumen: "El monitoreo continuo de K2 identificó tensiones crecientes con transportistas antes de que escalaran a un bloqueo de vía nacional.",
      resultados: [
        "Mesa de diálogo convocada antes de la fecha anunciada de bloqueo.",
        "Cero días de operación perdidos en el trimestre.",
      ],
    },
  ],
  sur: [
    {
      empresa: "Compañía Minera de referencia — Sur",
      region: "Puno",
      resumen: "Los reportes de K2 sobre tensiones sociales heredadas del corredor sur permitieron ajustar protocolos de seguridad vial antes del pico de movilizaciones.",
      resultados: [
        "Cero incidentes de seguridad en el personal durante el periodo de mayor conflictividad.",
        "Plan de contingencia logístico validado con dos semanas de anticipación.",
      ],
    },
  ],
};
