import type { Priority } from "@/types/k2";

// Colores exactos muestreados de la plantilla oficial "Reporte de Riesgo
// Sectorial" (Canva, julio 2026): borde/texto en tono brillante, relleno
// en el mismo tono oscurecido. Uso exclusivo de las páginas públicas de
// reporte — no se tocan los tokens --p1..--p4 del dashboard interno.
export const REPORT_SEVERITY: Record<Priority, { border: string; fill: string }> = {
  P1: { border: "#FF1E1F", fill: "#430202" }, // Crítico
  P2: { border: "#FF751F", fill: "#652700" }, // Alto
  P3: { border: "#FFDE59", fill: "#7A6307" }, // Medio
  P4: { border: "#528D38", fill: "#004101" }, // Bajo
};
