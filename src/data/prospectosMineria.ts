import type { ProspectoMinero, ZonaMinera } from "@/types/k2";

// ============================================================
// Prospección minera — lista de los 10 prospectos objetivo.
// Nombres de placeholder: reemplazar por la razón social real de
// cada empresa cuando el equipo comercial confirme la lista final.
// El "id" es el identificador que va en el link del correo:
//   https://<dominio>/reporte/<id>
// ============================================================

export const ZONA_LABEL: Record<ZonaMinera, string> = {
  norte: "Zona Norte",
  centro: "Zona Centro",
  sur: "Zona Sur",
};

// Regiones que se consideran parte de cada zona, usadas para armar
// el mapa de riesgo nacional y para filtrar noticias por zona.
export const ZONA_REGIONES: Record<ZonaMinera, string[]> = {
  norte: ["Cajamarca", "La Libertad", "Piura", "Lambayeque"],
  centro: ["Lima", "Junín", "Áncash"],
  sur: ["Arequipa", "Cusco", "Puno", "Moquegua", "Tacna"],
};

export const prospectosMineria: ProspectoMinero[] = [
  // Norte (3)
  { id: "aurifera-cajamarca", empresa: "Compañía Minera Aurífera del Norte S.A.C.", zona: "norte", region: "Cajamarca" },
  { id: "polimetalica-la-libertad", empresa: "Polimetálica La Libertad S.A.", zona: "norte", region: "La Libertad" },
  { id: "cobre-piura", empresa: "Minera Cobre Piura S.A.C.", zona: "norte", region: "Piura" },
  // Centro (3)
  { id: "andina-junin", empresa: "Minera Andina de Junín S.A.", zona: "centro", region: "Junín" },
  { id: "metales-lima", empresa: "Metales del Centro Lima S.A.C.", zona: "centro", region: "Lima" },
  { id: "siderurgica-ancash", empresa: "Siderúrgica y Minera de Áncash S.A.", zona: "centro", region: "Áncash" },
  // Sur (4)
  { id: "cobre-arequipa", empresa: "Minera Cobre Arequipa S.A.A.", zona: "sur", region: "Arequipa" },
  { id: "altiplano-puno", empresa: "Minera Altiplano Puno S.A.C.", zona: "sur", region: "Puno" },
  { id: "polimetales-cusco", empresa: "Polimetales del Cusco S.A.", zona: "sur", region: "Cusco" },
  { id: "sur-tacna-moquegua", empresa: "Minera Sur Tacna-Moquegua S.A.C.", zona: "sur", region: "Moquegua" },
];

export function getProspecto(id: string) {
  return prospectosMineria.find((p) => p.id === id);
}
