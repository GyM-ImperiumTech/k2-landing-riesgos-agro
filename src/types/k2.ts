export type Priority = "P1" | "P2" | "P3" | "P4";

// Zona minera del Perú — usada para clasificar noticias, el mapa de riesgo
// nacional y a qué landing corresponde cada suscriptor.
export type ZonaMinera = "norte" | "centro" | "sur";

// Fragmento de texto del panorama: `destacado` lo pinta en cian, como en la
// plantilla oficial (cifras y frases clave resaltadas dentro del párrafo).
export interface TextoSegmento {
  texto: string;
  destacado?: boolean;
}

export interface PanoramaRiesgoZona {
  intro: TextoSegmento[];
  factores: string[];
  cierre: TextoSegmento[];
  destacada: {
    imagen: string;
    lugar: string;
    fecha: string;
    pie: string;
  };
}

// Fila de la seccion "Proyecciones y recomendaciones": a la izquierda la
// proyeccion (con su nivel de alerta y probabilidad) y a la derecha la
// recomendacion que le corresponde.
export interface ProyeccionRiesgo {
  /** Ambito de la proyeccion, ej. "Corredor Minero Sur". */
  ambito: string;
  prioridad: Priority;
  /** Probabilidad estimada de ocurrencia, en porcentaje (0-100). */
  probabilidad: number;
  proyeccion: string;
  recomendacion: string;
}

// Callout del mapa "Zonas de Riesgo Activo": pinta un departamento con su
// color de criticidad y lo conecta a una caja con el detalle del caso.
export interface ZonaRiesgoActivo {
  /** Departamento a pintar en el mapa (clave de REGION_POS / SVG). */
  region: string;
  /** Texto de la píldora de encabezado, ej. "La Libertad - Pataz". */
  titulo: string;
  prioridad: Priority;
  /** Costado del mapa donde se ubica la caja. */
  lado: "left" | "right" | "bottom";
  cuerpo: TextoSegmento[];
}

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
