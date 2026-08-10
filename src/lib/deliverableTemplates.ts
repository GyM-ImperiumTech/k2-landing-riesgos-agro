import type { DeliverableBlock, DeliverableType } from "@/types/k2";

type BlockSeed = Pick<DeliverableBlock, "tipo" | "titulo" | "contenido">;

function seal(seeds: BlockSeed[]): DeliverableBlock[] {
  return seeds.map((b, i) => ({
    id: `b${i + 1}`,
    orden: i + 1,
    visible: true,
    ...b,
  }));
}

/**
 * Plantillas de bloques por defecto para cada formato de entregable.
 * Basadas en el modelo de "Reporte Integral de Riesgo" de K2.
 */
export function defaultBlocksFor(tipo: DeliverableType): DeliverableBlock[] {
  if (tipo === "alerta") {
    return seal([
      { tipo: "portada", titulo: "Cabecera — Alerta K2", contenido: "ALERTA K2 · Nivel de riesgo CRÍTICO" },
      { tipo: "evento", titulo: "Evento crítico", contenido: "Detalle factual del evento urgente." },
      { tipo: "texto", titulo: "Impacto inmediato", contenido: "¿Qué se ve afectado ahora mismo? Corredores, operaciones, personas." },
      { tipo: "acciones", titulo: "Recomendación K2 — acciones sugeridas", contenido: "1) ...\n2) ...\n3) ..." },
      { tipo: "fuentes", titulo: "Fuentes", contenido: "Listado con enlace y hora de publicación." },
    ]);
  }

  if (tipo === "radar") {
    // Diario
    return seal([
      { tipo: "portada", titulo: "Diario K2", contenido: "Recopilado del día" },
      { tipo: "mensaje_ejecutivo", titulo: "Mensaje del día", contenido: "Dos o tres líneas con lo más importante de la jornada." },
      { tipo: "evento", titulo: "Nivel Alto — noticias del día", contenido: "" },
      { tipo: "evento", titulo: "Nivel Medio — noticias del día", contenido: "" },
      { tipo: "evento", titulo: "Nivel Bajo — contexto y oportunidades", contenido: "Proyectos, inversión y noticias favorables." },
      { tipo: "acciones", titulo: "Recomendaciones del día", contenido: "" },
      { tipo: "fuentes", titulo: "Fuentes", contenido: "" },
    ]);
  }

  if (tipo === "semanal") {
    return seal([
      { tipo: "portada", titulo: "Semanal K2", contenido: "Semana XX · rango de fechas" },
      { tipo: "resumen", titulo: "Resumen ejecutivo de la semana", contenido: "" },
      { tipo: "hallazgos", titulo: "Hallazgos clave", contenido: "Top 5–7 eventos con mayor relevancia." },
      { tipo: "tendencias", titulo: "Línea de tiempo de la semana", contenido: "" },
      { tipo: "texto", titulo: "Análisis rápido", contenido: "Lectura K2 de lo que significan los eventos observados." },
      { tipo: "escenarios", titulo: "Proyección para la próxima semana", contenido: "Escenarios probables y variables a vigilar." },
      { tipo: "acciones", titulo: "Recomendaciones", contenido: "" },
      { tipo: "fuentes", titulo: "Fuentes y metodología", contenido: "" },
    ]);
  }

  // mensual — basado en el modelo del reporte integral
  return seal([
    { tipo: "portada", titulo: "Portada — Reporte mensual K2", contenido: "Mes · Sector · Año" },
    { tipo: "resumen", titulo: "Resumen ejecutivo", contenido: "Contexto favorable + riesgos observados." },
    { tipo: "hallazgos", titulo: "Alertas estratégicas del entorno", contenido: "" },
    { tipo: "texto", titulo: "Impacto transversal en seguridad", contenido: "Ej.: incremento estimado en costos de seguridad, requerimientos de protección." },
    { tipo: "mapa", titulo: "Panorama regional de riesgo", contenido: "Mapa por región con nivel de riesgo." },
    { tipo: "tendencias", titulo: "Línea de tiempo de eventos del mes", contenido: "" },
    { tipo: "escenarios", titulo: "Proyecciones de corto plazo", contenido: "Regiones con probabilidad estimada y color de alerta." },
    { tipo: "mensaje_ejecutivo", titulo: "Conclusión", contenido: "" },
    { tipo: "acciones", titulo: "Recomendaciones", contenido: "" },
    { tipo: "cta", titulo: "Contacto K2 y números de emergencia", contenido: "" },
    { tipo: "fuentes", titulo: "Fuentes y metodología", contenido: "" },
  ]);
}
