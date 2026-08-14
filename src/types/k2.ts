// Nivel de riesgo K2. Se mantiene el token P1..P4 porque es la clave que ya
// usan REPORT_SEVERITY, MAP_FILL y priorityLabel en todo el reporte (colores
// del mapa, píldoras, titulares). Equivalencia con las etiquetas del reporte:
//   P1 = crítico · P2 = alto · P3 = medio · P4 = bajo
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

/** Fuente citada, con el enlace exacto entregado en el documento editorial. */
export interface FuenteReporte {
  /** Nombre de la entidad, tal como debe mostrarse. */
  nombre: string;
  /** URL literal del documento editorial — no acortar ni reemplazar. */
  url?: string;
}

// ── 02 · LECTURA REGIONAL K2 ────────────────────────────────────────────
/** Patrón observado en la región, con su explicación. */
export interface PatronRegional {
  titulo: string;
  /**
   * Versión puntual que se muestra en la tarjeta. Condensada a pedido del
   * cliente sin cambiar el foco; el texto íntegro del documento queda en
   * `explicacionOriginal` como registro editorial.
   */
  explicacion: string;
  /** Texto literal del documento editorial. No se muestra; sirve de respaldo. */
  explicacionOriginal?: string;
}

export interface LecturaRegionalK2 {
  /** Ej. "¿Qué patrón estamos observando en el Norte?" */
  pregunta: string;
  patrones: PatronRegional[];
  /** Secuencia corta de "Señales a observar este mes", en orden. */
  senales: string[];
}

// ── 05 · PROYECCIONES Y RECOMENDACIONES ─────────────────────────────────
export interface ProyeccionRiesgo {
  /** Título de la tendencia, ej. "Explosivos y materiales sensibles". */
  ambito: string;
  /** Solo define el color; el texto mostrado es `nivel`. */
  prioridad: Priority;
  /**
   * Nivel cualitativo, LITERAL del documento (sin porcentajes). Es texto libre
   * y no una unión cerrada porque los reportes usan variantes como
   * "CRÍTICA EN FOCOS ESPECÍFICOS" además de ALTA / MEDIO-ALTA.
   */
  nivel: string;
  /** Detalle adicional, si el documento lo trae. */
  proyeccion?: string;
  recomendacion: string;
}

// ── 03 · MAPA DE RIESGO MINERO · PERÚ ───────────────────────────────────
/** Foco del mapa: pinta un departamento y lo conecta a su caja de detalle. */
export interface ZonaRiesgoActivo {
  /** Departamento que ancla la caja en el mapa (clave de REGION_POS / SVG). */
  region: string;
  /**
   * Departamentos a pintar. Los focos abarcan más de uno ("JUNÍN–PASCO"), así
   * que el color se aplica a todos; si falta, se pinta solo `region`.
   */
  regiones?: string[];
  /** Texto de la píldora de encabezado, ej. "La Libertad · Pataz–Quiruvilca". */
  titulo: string;
  /** Solo define el color; el texto mostrado es `nivelEtiqueta`. */
  prioridad: Priority;
  /** Nivel LITERAL del documento, ej. "CRÍTICO", "MEDIO-ALTO". */
  nivelEtiqueta?: string;
  /** Costado del mapa donde se ubica la caja. */
  lado: "left" | "right" | "bottom";
  /** Explicación del foco, si el documento la trae aparte de las amenazas. */
  cuerpo?: TextoSegmento[];
  /** Amenazas del foco, tal como las lista el documento. */
  amenaza?: string;
  /** Fuentes de referencia — los focos traen una o dos. */
  fuentes?: FuenteReporte[];
}

// ── 01 · RADAR REGIONAL / 04 · RADAR INTERNACIONAL ──────────────────────
export interface NoticiaReporte {
  titulo: string;
  resumen: string;
  fecha: string;
  /** Nombre de la fuente. Para el enlace usar `fuenteUrl`. */
  fuente: string;
  /** URL literal a la fuente oficial — se abre en pestaña nueva. */
  url?: string;
  /** Solo define el color; el texto mostrado es `nivelEtiqueta` si existe. */
  prioridad: Priority;
  /**
   * Nivel LITERAL del documento, ej. "CRÍTICO", "ALTO", "MEDIO-ALTO". Se
   * muestra tal cual: la escala editorial incluye niveles intermedios que no
   * existen en `priorityLabel`, y no deben reescribirse.
   */
  nivelEtiqueta?: string;
  /** Región o departamento (radar regional). */
  region?: string;
  /** País (radar internacional). */
  pais?: string;
  /** Localidad del hecho, ej. "Morropón, Piura" o "British Columbia". */
  lugar?: string;
  imagen?: string;
  /** Miniatura opcional; si falta, la tira usa `imagen`. */
  thumbnail?: string;
  palabraClave?: string;
  detalle?: string;
  /** Interpretación K2 de la noticia. */
  lecturaK2?: string;
  /** Amenazas predominantes asociadas. */
  amenazas?: string[];
  /** Radar internacional: apartado "Qué puede enseñarnos". */
  queEnsena?: string;
  /** Radar internacional: patrón identificado. */
  patron?: string;
}

// ── 06 · EXPERIENCIA K2 ─────────────────────────────────────────────────
export interface ExperienciaK2 {
  titulo: string;
  texto: string;
}

// ── 07 · METODOLOGÍA Y FUENTES ──────────────────────────────────────────
export interface MetodologiaReporte {
  fechaCorte: string;
  ventanaTemporal: string;
  /** Tipo de fuentes utilizadas, en la redacción del documento. */
  fuentes: string;
  /** Criterios observados; algunos reportes no los listan. */
  criterios?: string[];
  /**
   * Aclaraciones de cierre (Lectura K2, recomendaciones y niveles). Es una
   * lista porque cada reporte las agrupa distinto: uno las separa y otros las
   * resuelven en una sola frase.
   */
  notas: string[];
}
