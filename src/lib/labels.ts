import type { Priority, Sector } from "@/types/k2";

export const priorityLabel: Record<Priority, string> = {
  P1: "Crítico",
  P2: "Alto",
  P3: "Medio",
  P4: "Bajo",
};

export const priorityDescription: Record<Priority, string> = {
  P1: "Requiere atención inmediata.",
  P2: "Requiere atención prioritaria.",
  P3: "Requiere monitoreo y prevención.",
  P4: "Contexto general — puede representar oportunidades (inversión, proyectos favorables).",
};


export const sectorLabel: Record<Sector, string> = {
  mineria: "Minería",
  agroindustria: "Agroindustria",
  logistica: "Logística",
  salud: "Salud",
  industria: "Industria",
  retail: "Retail",
};


export const procesoEstadoLabel: Record<string, string> = {
  procesado_automaticamente: "Procesado automáticamente",
  incluido_en_entrega: "Incluido en entrega",
  descartado_baja_relevancia: "Descartado por baja relevancia",
  requiere_revision_excepcional: "Requiere revisión excepcional",
  archivado: "Archivado",
};

export const nivelAlertaLabel: Record<string, string> = {
  solo_resumenes: "Solo resúmenes",
  p1_p2: "Crítico y Alto",
  todas: "Todas las relevantes",
  solo_p1: "Solo Crítico",
  p1_p2_p3: "Crítico, Alto y Medio",
};

export const frecuenciaLabel: Record<string, string> = {
  alertas: "Alertas inmediatas",
  diario: "Diario",
  semanal: "Semanal",
  mensual: "Mensual",
};

export const tipoEntregaLabel: Record<string, string> = {
  alerta: "Alerta K2",
  radar: "Diario",
  semanal: "Semanal",
  mensual: "Mensual",
};


export const estadoReporteLabel: Record<string, string> = {
  borrador: "Borrador",
  en_edicion: "En edición",
  en_revision: "En revisión",
  cambios_solicitados: "Cambios solicitados",
  aprobado: "Aprobado",
  listo: "Listo para envío",
  programado: "Programado",
  enviado: "Distribuido",
  archivado: "Archivado",
};

// Etiqueta visual del nivel que puede generar una fuente (sin códigos P).
export function nivelesDesdePrioridades(ps: Priority[]): string[] {
  return ps.map((p) => priorityLabel[p]);
}
