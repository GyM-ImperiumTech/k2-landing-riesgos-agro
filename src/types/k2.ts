export type Priority = "P1" | "P2" | "P3" | "P4";

// Zona minera del Perú — usada para clasificar noticias, el mapa de riesgo
// nacional y a qué landing corresponde cada suscriptor.
export type ZonaMinera = "norte" | "centro" | "sur";

export interface NoticiaReporte {
  titulo: string;
  resumen: string;
  fecha: string;
  fuente: string;
  url?: string;
  prioridad: Priority;
  region?: string;
  imagen?: string;
  palabraClave?: string;
  detalle?: string;
}
