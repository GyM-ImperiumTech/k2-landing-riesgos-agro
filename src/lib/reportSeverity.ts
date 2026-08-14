import type { Priority } from "@/types/k2";

// Colores exactos muestreados de la plantilla oficial "Reporte de Riesgo
// Sectorial" (Canva, julio 2026): borde/texto en tono brillante, relleno
// en el mismo tono oscurecido. Uso exclusivo de las páginas públicas de
// reporte — no se tocan los tokens --p1..--p4 del dashboard interno.
export const REPORT_SEVERITY: Record<Priority, { border: string; fill: string }> = {
  P1: { border: "#FF1E1F", fill: "#430202" }, // Crítico
  P2: { border: "#FF751F", fill: "#652700" }, // Alto
  P3: { border: "#FFDE59", fill: "#7A6307" }, // Medio
  P4: { border: "#7ED957", fill: "#004101" }, // Bajo
};

// Relleno con el que se pinta el departamento en el mapa nacional: es un
// tono algo más profundo que el borde/texto de la leyenda (así aparece en la
// plantilla oficial, muestreado de la misma página del mapa).
export const MAP_FILL: Record<Priority, string> = {
  P1: "#E00000",
  P2: "#F4740B",
  P3: "#FFCC00",
  P4: "#5CB82F",
};

// Gris azulado de los departamentos sin actividad reportada — es el fill
// nativo del SVG oficial del Perú y también el de la píldora
// "Sin participación" de la leyenda.
export const MAP_SIN_PARTICIPACION = { border: "#F0F0F0", fill: "#293D4A" };
