import type {
  ExperienciaK2,
  LecturaRegionalK2,
  MetodologiaReporte,
  NoticiaReporte,
  ProyeccionRiesgo,
  ZonaMinera,
  ZonaRiesgoActivo,
} from "@/types/k2";
/* Collages oficiales de Agosto 2026. Son los de
 * `src/assets/Collages_Radar_Mineria_Agosto_2026/` recomprimidos para web
 * (1920x1080 -> 1600x900, calidad 82: 14.5 MB -> 3.9 MB). No se recortó ni se
 * alteró el encuadre de ninguno; los originales siguen en esa carpeta.
 * A la derecha, el archivo original al que corresponde cada uno. */
import norte1 from "@/assets/noticias/oficiales/norte-1.jpg";   // 01_Piura_SUCAMEC_17_toneladas_explosivos
import norte2 from "@/assets/noticias/oficiales/norte-2.jpg";   // 02_La_Libertad_5200_dinamitas_Quiruvilca
import norte3 from "@/assets/noticias/oficiales/norte-3.jpg";   // 03_La_Libertad_Socavon_200_metros
import norte4 from "@/assets/noticias/oficiales/norte-4.jpg";   // 04_Cajamarca_Cierre_mina_Sipan
import centro1 from "@/assets/noticias/oficiales/centro-1.jpg"; // 01_Canete_Operacion_clandestina
import centro2 from "@/assets/noticias/oficiales/centro-2.jpg"; // 02_Pasco_Filtraciones_agua_acida
import centro3 from "@/assets/noticias/oficiales/centro-3.jpg"; // 03_Junin_Fuga_de_relaves_Carahuacra
import centro4 from "@/assets/noticias/oficiales/centro-4.jpg"; // 04_Junin_Incautacion_1043_explosivos_Tarma
import sur1 from "@/assets/noticias/oficiales/sur-1.jpg";       // 01_Madre_de_Dios_Red_mineria_ilegal_arsenal
import sur2 from "@/assets/noticias/oficiales/sur-2.jpg";       // 02_Apurimac_Dialogo_Pamputa_Las_Bambas
import sur3 from "@/assets/noticias/oficiales/sur-3.jpg";       // 03_Cusco_Interdiccion_mineria_ilegal_Paucartambo
import sur4 from "@/assets/noticias/oficiales/sur-4.jpg";       // 04_Madre_de_Dios_Operacion_FFAA_25_millones
import global1 from "@/assets/noticias/oficiales/global-1.jpg"; // 01_Sudafrica_1149_detenidos
import global2 from "@/assets/noticias/oficiales/global-2.jpg"; // 02_Canada_Incendio_Black_Dome_Mine
import global3 from "@/assets/noticias/oficiales/global-3.jpg"; // 03_Australia_Explosion_tunel_mina

/* ============================================================================
 * CONTENIDO EDITORIAL DEL REPORTE DE RIESGO SECTORIAL · MINERÍA · AGOSTO 2026
 *
 * Fuente de verdad: los documentos entregados por el equipo editorial
 *   src/assets/K2_Reporte_Riesgo_Mineria_Zona_{Norte,Centro,Sur}_Agosto_2026.docx
 *
 * Los textos, fechas, cifras, niveles, Lecturas K2, amenazas, fuentes y
 * enlaces están transcritos LITERALMENTE de esos documentos. No corregir,
 * resumir ni reescribir aquí: cualquier cambio debe venir del documento.
 *
 * `prioridad` (P1..P4) solo elige el color del sistema visual; el texto que se
 * muestra es `nivelEtiqueta`, con el nivel literal del documento:
 *   CRÍTICO → P1 · ALTO → P2 · MEDIO-ALTO → P3
 *
 * IMÁGENES: los documentos no traen imágenes. Cada noticia usa por ahora la
 * foto demo que ya existía en su posición, lista para recibir la definitiva.
 * ========================================================================== */

/** Periodo mostrado en la portada, común a las tres zonas. */
export const PERIODO_REPORTE = "Agosto 2026";

// ── 01 · RADAR REGIONAL ─────────────────────────────────────────────────
/** Bajada del bloque 01, literal de cada documento. */
export const radarRegionalBajada: Record<ZonaMinera, string> = {
  norte: "4 acontecimientos relevantes en la Zona Norte",
  centro: "4 acontecimientos relevantes en la Zona Centro",
  sur: "4 acontecimientos relevantes en la Zona Sur",
};

export const radarRegionalPorZona: Record<ZonaMinera, NoticiaReporte[]> = {
  norte: [
    {
      region: "Piura",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      titulo: "SUCAMEC inmoviliza más de 1.7 toneladas de explosivos por irregularidades en su almacenamiento",
      fecha: "2 de julio de 2026",
      lugar: "Morropón, Piura",
      resumen:
        "La SUCAMEC inmovilizó 1,717.8 kg de explosivos y materiales relacionados durante acciones de fiscalización realizadas en un polvorín ubicado en el centro poblado Zapotal.",
      detalle:
        "La intervención detectó que los explosivos y accesorios de voladura eran almacenados con la autorización de adquisición y uso vencida, por lo que se dispuso su inmovilización inmediata.",
      lecturaK2:
        "El control de explosivos forma parte del riesgo patrimonial de una operación. Una brecha en almacenamiento, autorización o trazabilidad puede aumentar la exposición de instalaciones, personal y comunidades próximas.",
      amenazas: ["explosivos", "control de insumos", "trazabilidad"],
      fuente: "Ministerio del Interior / SUCAMEC",
      url: "https://www.gob.pe/institucion/mininter/noticias/1414294-sucamec-inmoviliza-mas-de-1-7-toneladas-de-explosivos-y-evita-su-uso-indebido-en-piura",
      imagen: norte1,
    },
    {
      region: "La Libertad",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      titulo: "Más de 5,200 unidades de dinamita son incautadas en Quiruvilca",
      fecha: "10 de julio de 2026",
      lugar: "Santiago de Chuco, La Libertad",
      resumen:
        "La Policía Nacional desarticuló a la banda denominada “Los Elegantes de Quiruvilca II” e incautó 5,213 unidades de dinamita, 500 fulminantes y 13 rollos de mecha de seguridad.",
      detalle:
        "El Ministerio del Interior vinculó la intervención con las acciones contra la criminalidad y la minería ilegal en la región.",
      lecturaK2:
        "La disponibilidad de grandes volúmenes de material explosivo fuera de circuitos controlados incrementa la exposición de las operaciones cercanas, especialmente en rutas, almacenes, campamentos y puntos de acceso.",
      amenazas: ["explosivos", "criminalidad organizada", "minería ilegal"],
      fuente: "Ministerio del Interior",
      url: "https://www.gob.pe/institucion/mininter/noticias/1417632-la-libertad-pnp-desarticula-banda-criminal-e-incauta-mas-de-5-200-explosivos",
      imagen: norte2,
    },
    {
      region: "La Libertad",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      titulo: "Fiscalía detecta una operación minera ilegal con un socavón de casi 200 metros",
      fecha: "13 de julio de 2026",
      lugar: "Quiruvilca, La Libertad",
      resumen:
        "La Fiscalía Especializada en Materia Ambiental encontró un socavón de casi 200 metros de profundidad, maquinaria pesada, motores, generadores eléctricos, nitrato de amonio y 641 sacos de material mineralizado.",
      detalle:
        "Durante la intervención también fueron encontrados explosivos, detonadores y mechas de seguridad manipulados sin autorización de SUCAMEC.",
      lecturaK2:
        "La escala de la infraestructura identificada evidencia que determinadas operaciones ilegales poseen capacidad logística y permanencia operacional. El riesgo deja de limitarse al punto de extracción y puede involucrar redes de abastecimiento, transporte, personal, maquinaria y seguridad paralelas.",
      amenazas: ["minería ilegal organizada", "ocupación territorial", "infraestructura clandestina"],
      fuente: "Ministerio Público — Fiscalía de la Nación",
      url: "https://www.gob.pe/institucion/mpfn/noticias/1418068-fema-consigue-prision-preventiva-para-tres-investigados-por-mineria-ilegal-en-la-libertad",
      imagen: norte3,
    },
    {
      region: "Cajamarca",
      nivelEtiqueta: "MEDIO-ALTO",
      prioridad: "P3",
      titulo: "Acuerdo comunitario permite asegurar la continuidad de un plan de cierre minero en Cajamarca",
      fecha: "10 de julio de 2026",
      lugar: "San Miguel, Cajamarca",
      resumen:
        "El Ministerio de Energía y Minas facilitó un acuerdo entre una empresa minera y una comunidad campesina que permitió renovar por 14 años el uso de terrenos necesarios para continuar actividades de rehabilitación ambiental y monitoreo post cierre.",
      detalle: "El acuerdo incorpora mecanismos de comunicación y seguimiento entre las partes.",
      lecturaK2:
        "La continuidad de una operación no depende únicamente de amenazas físicas. La gestión preventiva de compromisos territoriales, accesos y relacionamiento comunitario puede evitar que una controversia evolucione hacia una afectación operacional.",
      amenazas: ["conflictividad social", "accesos", "continuidad operacional"],
      fuente: "Ministerio de Energía y Minas",
      url: "https://www.gob.pe/institucion/minem/noticias/1417235-minem-facilita-dialogo-para-garantizar-la-continuidad-del-plan-de-cierre-de-la-mina-sipan-y-el-desarrollo-de-la-comunidad-pampa-de-cuyoc",
      imagen: norte4,
    },
  ],
  centro: [
    {
      region: "Lima",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      titulo: "Operación clandestina en Cañete contaba con socavones, explosivos, maquinaria y arma de fuego",
      fecha: "30 de junio de 2026",
      lugar: "Coayllo, Cañete",
      resumen:
        "La Fiscalía Especializada en Materia Ambiental detuvo a ocho personas luego de detectar socavones en explotación, campamentos, almacenes, ventilación, bombeo y maquinaria pesada.",
      detalle:
        "Durante la intervención también se encontraron explosivos, nitrato de amonio, conexión satelital y una pistola calibre 9 mm abastecida.",
      lecturaK2:
        "La convergencia entre infraestructura minera, explosivos, comunicaciones, maquinaria y armamento refleja un nivel de organización considerable. El análisis territorial de amenazas debe extenderse más allá del perímetro inmediato de una operación formal.",
      amenazas: ["minería ilegal", "armamento", "infraestructura clandestina"],
      fuente: "Ministerio Público — Fiscalía de la Nación",
      url: "https://www.gob.pe/institucion/mpfn/noticias/1412950-fema-consigue-la-detencion-de-ocho-investigados-por-actividades-de-mineria-ilegal-en-canete",
      imagen: centro1,
    },
    {
      region: "Pasco",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      titulo: "Contraloría alerta filtraciones de agua ácida en proyecto de remediación de más de S/41 millones",
      fecha: "14 de julio de 2026",
      lugar: "Santa Ana de Tusi, Pasco",
      resumen:
        "La Contraloría General advirtió deficiencias técnicas en un proyecto de recuperación ambiental de la quebrada Ranra.",
      detalle:
        "La supervisión identificó descargas de agua de coloración anaranjada hacia el río, filtraciones con características ácidas y deficiencias en cercos que permitirían el ingreso de personas y animales a áreas de peligro.",
      lecturaK2:
        "Una contingencia ambiental puede evolucionar rápidamente hacia exposición operacional, comunitaria y reputacional. El control físico de zonas restringidas, la detección de anomalías y la capacidad de respuesta forman parte de la protección de una operación.",
      amenazas: ["ambiental", "accesos no controlados", "continuidad"],
      fuente: "Contraloría General de la República",
      url: "https://www.gob.pe/institucion/contraloria/noticias/1418589-contraloria-alerta-deficiencias-y-riesgo-de-contaminacion-en-obra-de-remediacion-ambiental-de-mas-de-s-41-millones",
      imagen: centro2,
    },
    {
      region: "Junín",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      titulo: "OEFA supervisa fuga de relaves en una unidad minera de Yauli",
      fecha: "21 de julio de 2026",
      lugar: "Yauli, Junín",
      resumen:
        "OEFA realizó acciones de supervisión después del reporte de una fuga de relaves en una unidad minera ubicada en Yauli, Junín. La información preliminar señaló aproximadamente 3.5 m³ de relaves y un área de suelo afectada cercana a 669 m².",
      lecturaK2:
        "Una emergencia operacional exige detección temprana, delimitación del área, control de accesos, comunicación y coordinación inmediata entre seguridad, operaciones y equipos técnicos. El tiempo de reacción también forma parte del control del riesgo.",
      amenazas: ["emergencia operacional", "contingencia ambiental"],
      fuente: "Organismo de Evaluación y Fiscalización Ambiental — OEFA",
      url: "https://www.gob.pe/institucion/oefa/noticias/1421406-oefa-superviso-fuga-de-relaves-en-unidad-minera-carahuacra-en-junin",
      imagen: centro3,
    },
    {
      region: "Junín",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      titulo: "Fiscalía incauta 1,043 explosivos destinados a minería ilegal en Tarma",
      fecha: "24 de julio de 2026",
      lugar: "Tarma, Junín",
      resumen: "La FEMA incautó 1,043 explosivos y una caja con 100 detonadores en Huayquín Grande.",
      detalle:
        "Durante la intervención también se identificó un campamento e infraestructura utilizada para la extracción ilegal de minerales.",
      lecturaK2:
        "La circulación de explosivos asociada a infraestructura ilegal aumenta la necesidad de inteligencia territorial, control de accesos y monitoreo del entorno alrededor de operaciones formales.",
      amenazas: ["explosivos", "minería ilegal", "infraestructura clandestina"],
      fuente: "Ministerio Público — Fiscalía de la Nación",
      url: "https://www.gob.pe/institucion/mpfn/noticias/1422634-fema-logra-la-incautacion-de-mas-de-1000-explosivos-destinados-a-la-mineria-ilegal-en-junin",
      imagen: centro4,
    },
  ],
  sur: [
    {
      region: "Madre de Dios",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      titulo: "Red vinculada a minería ilegal operaba con arsenal de guerra",
      fecha: "7 de julio de 2026",
      lugar: "Inambari, Tambopata",
      resumen:
        "La Policía Nacional desarticuló a la organización denominada “Los Guardianes de La Pampa” y capturó a 21 presuntos integrantes.",
      detalle:
        "Durante la operación fueron incautados 19 fusiles, ocho pistolas, diez granadas y abundante munición. El Ministerio del Interior vinculó a la organización con minería ilegal, extorsión y sicariato.",
      lecturaK2:
        "La minería ilegal puede evolucionar hacia estructuras criminales con capacidad armada propia. En corredores expuestos, esto modifica el nivel de amenaza sobre personal, transportes, campamentos, rutas y puntos críticos.",
      amenazas: ["crimen organizado", "capacidad armada", "minería ilegal"],
      fuente: "Ministerio del Interior",
      url: "https://www.gob.pe/institucion/mininter/noticias/1415847-madre-de-dios-pnp-asesta-nuevo-golpe-a-la-mineria-ilegal-con-21-detenidos-y-arsenal-de-guerra-incautado",
      imagen: sur1,
    },
    {
      region: "Apurímac",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      titulo: "MINEM instala nuevo espacio de diálogo entre una comunidad y empresa minera en Cotabambas",
      fecha: "9 de julio de 2026",
      lugar: "Cotabambas, Apurímac",
      resumen:
        "MINEM facilitó un espacio de diálogo entre una comunidad campesina y una empresa minera para abordar asuntos relacionados con el área de influencia de un proyecto ubicado en Cotabambas.",
      lecturaK2:
        "En el corredor minero sur, la continuidad sigue dependiendo de la capacidad de detectar anticipadamente cambios en el entorno social y mantener mecanismos de diálogo antes de que una controversia afecte accesos o desplazamientos.",
      amenazas: ["conflictividad social", "accesos", "continuidad"],
      fuente: "Ministerio de Energía y Minas",
      url: "https://www.gob.pe/institucion/minem/noticias/1416938-minem-viabiliza-espacio-de-dialogo-entre-comunidad-campesina-de-pamputa-y-empresa-minera-las-bambas",
      imagen: sur2,
    },
    {
      region: "Cusco",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      titulo: "Interdicción detecta minería ilegal subterránea y extracción directa en un río",
      fecha: "1 de julio de 2026",
      lugar: "Paucartambo, Cusco",
      resumen:
        "La FEMA ejecutó una intervención en Choquepunco y constató labores mineras subterráneas y actividades extractivas ilegales directamente en el cauce del río Pumachaca.",
      detalle: "Los bienes destruidos e inutilizados fueron valorizados en más de S/19 millones.",
      lecturaK2:
        "La escala económica de la infraestructura revela capacidad de permanencia y reposición. El análisis de riesgo debe considerar las rutas de abastecimiento, maquinaria, transporte, personal y financiamiento que permiten sostener una actividad ilegal.",
      amenazas: ["minería ilegal", "infraestructura", "logística"],
      fuente: "Ministerio Público — Fiscalía de la Nación",
      url: "https://www.gob.pe/institucion/mpfn/noticias/1413703-fema-cusco-ejecuta-interdiccion-contra-la-mineria-ilegal-en-paucartambo-inutilizando-e-impidiendo-las-actividades-ilicitas",
      imagen: sur3,
    },
    {
      region: "Madre de Dios",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      titulo: "Nueva operación neutraliza infraestructura de minería ilegal valorizada en más de S/25 millones",
      fecha: "24 de julio de 2026",
      lugar: "Madre de Dios",
      resumen:
        "El Comando Operacional del Sur, Policía Nacional y Fiscalía ejecutaron una operación conjunta helitransportada y terrestre en sectores afectados por economías ilícitas.",
      detalle: "La infraestructura neutralizada superó los S/25 millones de valorización.",
      lecturaK2:
        "La repetición de intervenciones de gran escala en periodos cortos revela capacidad de regeneración y dispersión territorial. El riesgo debe analizarse como una red logística y financiera, no solamente como puntos aislados de extracción.",
      amenazas: ["minería ilegal organizada", "control territorial", "logística clandestina"],
      fuente: "Comando Conjunto de las Fuerzas Armadas",
      url: "https://www.gob.pe/institucion/ccffaa/noticias/1423162-las-fuerzas-armadas-consolidan-el-control-territorial-con-nuevo-golpe-a-la-mineria-ilegal-en-madre-de-dios",
      imagen: sur4,
    },
  ],
};

// ── 02 · LECTURA REGIONAL K2 ────────────────────────────────────────────
export const lecturaRegionalPorZona: Record<ZonaMinera, LecturaRegionalK2> = {
  norte: {
    pregunta: "¿Qué patrón estamos observando en el Norte?",
    patrones: [
      {
        titulo: "Mayor exposición relacionada con explosivos",
        explicacion:
          "Las intervenciones en Piura y La Libertad involucran volúmenes significativos de explosivos. Trazabilidad, almacenamiento y transporte siguen siendo variables relevantes del riesgo patrimonial.",
        explicacionOriginal:
          "Las intervenciones recientes en Piura y La Libertad involucran cantidades significativas de explosivos y accesorios de voladura. La trazabilidad, almacenamiento, transporte y control de materiales sensibles se mantienen como variables relevantes para el riesgo patrimonial.",
      },
      {
        titulo: "La minería ilegal muestra capacidad operacional",
        explicacion:
          "Socavones profundos, maquinaria pesada, generadores e insumos químicos revelan una organización superior a la de una actividad extractiva ocasional.",
        explicacionOriginal:
          "El hallazgo de socavones profundos, maquinaria pesada, generadores, insumos químicos y material procesado revela un grado de organización superior al de una actividad extractiva ocasional.",
      },
      {
        titulo: "El componente social sigue formando parte de la continuidad",
        explicacion:
          "El caso Sipán muestra que el diálogo y el seguimiento de compromisos pueden evitar que una diferencia comunitaria escale a una afectación operacional.",
        explicacionOriginal:
          "El caso Sipán muestra que mecanismos de diálogo, seguimiento de compromisos y gestión territorial pueden evitar que una diferencia contractual o comunitaria evolucione hacia una afectación operacional.",
      },
    ],
    senales: [
      "Explosivos e insumos sensibles",
      "redes logísticas",
      "accesos críticos",
      "actividad irregular alrededor de la operación",
      "relación comunitaria",
    ],
  },
  centro: {
    pregunta: "¿Qué patrón estamos observando en el Centro?",
    patrones: [
      {
        titulo: "Riesgos distintos convergen sobre la continuidad",
        explicacion:
          "Minería ilegal organizada, explosivos y contingencias ambientales aparecen simultáneamente en un mismo entorno regional.",
        explicacionOriginal:
          "En un mismo entorno regional aparecen simultáneamente minería ilegal organizada, explosivos y contingencias ambientales de operaciones formales.",
      },
      {
        titulo: "El perímetro ya no es suficiente",
        explicacion:
          "Parte del riesgo está fuera del núcleo: activos periféricos, socavones clandestinos, zonas ambientales sensibles y corredores dispersos.",
        explicacionOriginal:
          "Parte de los riesgos se encuentra en activos periféricos, socavones clandestinos, zonas ambientales sensibles, vías y corredores con instalaciones dispersas.",
      },
      {
        titulo: "Una emergencia ambiental también es un evento de seguridad",
        explicacion:
          "Controlar accesos, preservar evidencia y coordinar con autoridades exige que seguridad participe junto con las áreas técnicas.",
        explicacionOriginal:
          "Controlar accesos, preservar evidencia, delimitar áreas peligrosas, establecer comunicaciones y coordinar con autoridades requiere la participación de seguridad junto con las áreas técnicas.",
      },
    ],
    senales: [
      "Explosivos",
      "instalaciones clandestinas",
      "activos periféricos",
      "contingencias ambientales",
      "accesos restringidos",
    ],
  },
  sur: {
    pregunta: "¿Qué patrón estamos observando en el Sur?",
    patrones: [
      {
        titulo: "Convergencia entre minería ilegal y crimen armado",
        explicacion:
          "Madre de Dios demuestra que organizaciones de extracción ilegal cuentan con armamento y capacidad de protección territorial.",
        explicacionOriginal:
          "Madre de Dios demuestra que determinadas organizaciones vinculadas a extracción ilegal cuentan además con armamento y capacidad de protección territorial.",
      },
      {
        titulo: "La continuidad sigue dependiendo del componente social",
        explicacion:
          "Los diálogos activos en Apurímac confirman que la relación comunidad–operación debe seguirse antes de cualquier afectación de accesos.",
        explicacionOriginal:
          "Los espacios de diálogo activos en Apurímac muestran que la relación comunidad–operación continúa siendo una variable que debe seguirse antes de cualquier potencial afectación de accesos o continuidad.",
      },
      {
        titulo: "Las redes ilegales poseen infraestructura significativa",
        explicacion:
          "Las intervenciones en Cusco y Madre de Dios involucran infraestructura de decenas de millones de soles: capacidad logística y de reposición.",
        explicacionOriginal:
          "Las intervenciones recientes en Cusco y Madre de Dios involucran infraestructura valorizada en decenas de millones de soles. Esto sugiere capacidad logística, abastecimiento y reposición.",
      },
    ],
    senales: [
      "Conflictividad",
      "rutas críticas",
      "minería ilegal",
      "abastecimiento",
      "capacidad armada",
      "control territorial",
    ],
  },
};

// ── 03 · MAPA DE RIESGO MINERO · PERÚ ───────────────────────────────────
export const MAPA_SUBTITULO = "Principales focos que estamos observando";
/**
 * Aclaración que trae el reporte de la Zona Centro. Se muestra en las tres
 * versiones porque el mapa es común y la aclaración aplica igual; concuerda
 * con la nota de metodología presente en los tres documentos.
 */
export const MAPA_NOTA = "Los niveles corresponden a una evaluación editorial K2.";

const URL_LA_LIBERTAD =
  "https://www.gob.pe/institucion/mininter/noticias/1417632-la-libertad-pnp-desarticula-banda-criminal-e-incauta-mas-de-5-200-explosivos";
const URL_FEMA_LA_LIBERTAD =
  "https://www.gob.pe/institucion/mpfn/noticias/1418068-fema-consigue-prision-preventiva-para-tres-investigados-por-mineria-ilegal-en-la-libertad";
const URL_TARMA =
  "https://www.gob.pe/institucion/mpfn/noticias/1422634-fema-logra-la-incautacion-de-mas-de-1000-explosivos-destinados-a-la-mineria-ilegal-en-junin";
const URL_OEFA =
  "https://www.gob.pe/institucion/oefa/noticias/1421406-oefa-superviso-fuga-de-relaves-en-unidad-minera-carahuacra-en-junin";
const URL_PAMPUTA =
  "https://www.gob.pe/institucion/minem/noticias/1416938-minem-viabiliza-espacio-de-dialogo-entre-comunidad-campesina-de-pamputa-y-empresa-minera-las-bambas";
const URL_PAUCARTAMBO =
  "https://www.gob.pe/institucion/mpfn/noticias/1413703-fema-cusco-ejecuta-interdiccion-contra-la-mineria-ilegal-en-paucartambo-inutilizando-e-impidiendo-las-actividades-ilicitas";
const URL_MDD_PNP =
  "https://www.gob.pe/institucion/mininter/noticias/1415847-madre-de-dios-pnp-asesta-nuevo-golpe-a-la-mineria-ilegal-con-21-detenidos-y-arsenal-de-guerra-incautado";
const URL_MDD_CCFFAA =
  "https://www.gob.pe/institucion/ccffaa/noticias/1423162-las-fuerzas-armadas-consolidan-el-control-territorial-con-nuevo-golpe-a-la-mineria-ilegal-en-madre-de-dios";
const URL_PIURA =
  "https://www.gob.pe/institucion/mininter/noticias/1414294-sucamec-inmoviliza-mas-de-1-7-toneladas-de-explosivos-y-evita-su-uso-indebido-en-piura";
const URL_SIPAN =
  "https://www.gob.pe/institucion/minem/noticias/1417235-minem-facilita-dialogo-para-garantizar-la-continuidad-del-plan-de-cierre-de-la-mina-sipan-y-el-desarrollo-de-la-comunidad-pampa-de-cuyoc";

/**
 * Panorama nacional, COMÚN a las tres zonas. Se conserva la variante del
 * reporte Norte porque es la única que trae la explicación de cada foco
 * además de las amenazas.
 */
export const mapaRiesgo: ZonaRiesgoActivo[] = [
    {
      region: "La Libertad",
      titulo: "La Libertad · Pataz–Quiruvilca",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      lado: "left",
      amenaza: "Minería ilegal · explosivos · criminalidad organizada.",
      cuerpo: [
        {
          texto:
            "Se mantienen señales de alta capacidad logística y disponibilidad de explosivos vinculadas al entorno de minería ilegal.",
        },
      ],
      fuentes: [{ nombre: "Ministerio del Interior", url: URL_LA_LIBERTAD }, { nombre: "Ministerio Público", url: URL_FEMA_LA_LIBERTAD }],
    },
    {
      region: "Junín",
      regiones: ["Junín", "Pasco"],
      titulo: "Junín–Pasco",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      lado: "right",
      amenaza: "Explosivos · minería ilegal · contingencias ambientales.",
      cuerpo: [
        {
          texto:
            "En Tarma fueron incautados más de mil explosivos vinculados a infraestructura minera ilegal. En paralelo, organismos fiscalizadores reportaron contingencias ambientales en Junín y Pasco.",
        },
      ],
      fuentes: [{ nombre: "Ministerio Público", url: URL_TARMA }, { nombre: "OEFA", url: URL_OEFA }],
    },
    {
      region: "Apurímac",
      regiones: ["Apurímac", "Cusco"],
      titulo: "Apurímac–Cusco",
      nivelEtiqueta: "ALTO",
      prioridad: "P2",
      lado: "left",
      amenaza: "Conflictividad · accesos · minería ilegal.",
      cuerpo: [
        {
          texto:
            "Se mantienen espacios activos de diálogo alrededor de operaciones mineras mientras continúan intervenciones contra infraestructura de minería ilegal en Cusco.",
        },
      ],
      fuentes: [{ nombre: "Ministerio de Energía y Minas", url: URL_PAMPUTA }, { nombre: "Ministerio Público", url: URL_PAUCARTAMBO }],
    },
    {
      region: "Madre de Dios",
      titulo: "Madre de Dios",
      nivelEtiqueta: "CRÍTICO",
      prioridad: "P1",
      lado: "right",
      amenaza: "Minería ilegal · crimen organizado · capacidad armada · control territorial.",
      cuerpo: [
        {
          texto:
            "Intervenciones recientes muestran organizaciones vinculadas a minería ilegal con armamento de guerra e infraestructura de gran escala.",
        },
      ],
      fuentes: [{ nombre: "Ministerio del Interior", url: URL_MDD_PNP }, { nombre: "Comando Conjunto de las Fuerzas Armadas", url: URL_MDD_CCFFAA }],
    },
    {
      region: "Piura",
      regiones: ["Piura", "Cajamarca"],
      titulo: "Piura–Cajamarca",
      nivelEtiqueta: "MEDIO-ALTO",
      prioridad: "P3",
      lado: "bottom",
      amenaza: "Explosivos · gestión territorial · continuidad.",
      cuerpo: [
        {
          texto:
            "La fiscalización de explosivos en Piura y los procesos de diálogo asociados a operaciones mineras en Cajamarca muestran dos tipos diferentes de exposición que requieren prevención.",
        },
      ],
      // El reporte Norte no lista fuentes para este foco; se toman las que sí
      // trae el reporte Centro para el MISMO foco, para que no quede sin
      // respaldo. Son los enlaces de las dos noticias que lo sustentan.
      fuentes: [
        { nombre: "Ministerio del Interior / SUCAMEC", url: URL_PIURA },
        { nombre: "Ministerio de Energía y Minas", url: URL_SIPAN },
      ],
    },
  ];

// ── 04 · RADAR INTERNACIONAL ────────────────────────────────────────────
export const RADAR_INTERNACIONAL_BAJADA = "3 señales globales relevantes para operaciones mineras";

const URL_SUDAFRICA = "https://www.sanews.gov.za/node/82930";
const URL_CANADA = "https://www.emergencyinfobc.gov.bc.ca/event/wildfire-tnrd-16jul26/";
const URL_AUSTRALIA = "https://www.resources.nsw.gov.au/news-articles/dangerous-incident-involving-an-explosion";

/**
 * Señales globales, COMUNES a las tres zonas. Se conserva la variante del
 * reporte Norte porque es la única que incluye el campo `Patrón:` y la
 * localidad de cada hecho.
 */
export const radarInternacional: NoticiaReporte[] = [
    {
      pais: "Sudáfrica",
      prioridad: "P2",
      titulo: "Operativo nacional contra minería ilegal y crimen organizado deja 1,149 detenidos",
      fecha: "17 de julio de 2026",
      resumen:
        "Las autoridades sudafricanas informaron que Operation Prosper realizó acciones coordinadas contra minería ilegal, organizaciones criminales y violencia asociada.",
      queEnsena:
        "Cuando la minería ilegal alcanza suficiente escala deja de ser exclusivamente un problema extractivo y puede evolucionar hacia un problema de seguridad territorial, logística y crimen organizado.",
      patron: "minería ilegal + crimen organizado.",
      fuente: "South African Government News Agency",
      url: URL_SUDAFRICA,
      imagen: global1,
    },
    {
      pais: "Canadá",
      prioridad: "P2",
      titulo: "Incendio forestal obliga a ordenar evacuación en la zona de Black Dome Mine",
      fecha: "23 de julio de 2026",
      lugar: "British Columbia",
      resumen:
        "Las autoridades ampliaron una orden de evacuación debido al incendio French Bar Creek e incluyeron el área de Black Dome Mine.",
      queEnsena:
        "Una amenaza externa puede afectar una operación aunque no se origine dentro de la mina. Rutas de evacuación, comunicaciones, continuidad logística y protocolos de crisis deben considerar escenarios fuera del perímetro.",
      patron: "continuidad operacional + amenazas externas.",
      fuente: "EmergencyInfoBC — Government of British Columbia",
      url: URL_CANADA,
      imagen: global2,
    },
    {
      pais: "Australia",
      prioridad: "P3",
      titulo: "Regulador publica investigación tras explosión en túnel de una mina",
      fecha: "17 de julio de 2026",
      lugar: "Nueva Gales del Sur",
      resumen:
        "El Resources Regulator publicó una investigación sobre una explosión producida en un túnel de recuperación después de trabajos de soldadura por electrofusión. Los trabajadores habían abandonado el lugar previamente y no hubo heridos.",
      queEnsena:
        "La continuidad también depende de controles operacionales, permisos de trabajo, supervisión y detección de condiciones peligrosas.",
      patron: "seguridad operacional + prevención.",
      fuente: "NSW Resources Regulator",
      url: URL_AUSTRALIA,
      imagen: global3,
    },
  ];

// ── 05 · PROYECCIONES Y RECOMENDACIONES ─────────────────────────────────
export const proyeccionesPorZona: Record<ZonaMinera, ProyeccionRiesgo[]> = {
  norte: [
    {
      ambito: "Explosivos y materiales sensibles",
      nivel: "ALTA",
      prioridad: "P2",
      recomendacion:
        "reforzar validación de proveedores, controles de ingreso y salida, trazabilidad de material sensible y protocolos ante pérdida o desviación de explosivos.",
    },
    {
      ambito: "Expansión de infraestructura ilegal",
      nivel: "ALTA",
      prioridad: "P2",
      recomendacion:
        "monitorear periódicamente rutas secundarias, accesos no controlados y cambios inusuales de actividad alrededor de las operaciones.",
    },
    {
      ambito: "Conflictividad y continuidad",
      nivel: "MEDIO-ALTA",
      prioridad: "P3",
      recomendacion:
        "establecer señales tempranas y responsables definidos antes de cualquier afectación sobre accesos, comunidades o continuidad.",
    },
  ],
  centro: [
    {
      ambito: "Minería ilegal + explosivos",
      nivel: "ALTA",
      prioridad: "P2",
      recomendacion:
        "cruzar inteligencia patrimonial con movimientos atípicos de maquinaria, insumos y accesos alrededor de la operación.",
    },
    {
      ambito: "Contingencias con impacto operacional",
      nivel: "ALTA",
      prioridad: "P2",
      recomendacion:
        "integrar seguridad dentro de los protocolos ambientales y de emergencia: delimitación, accesos, comunicaciones, evidencia y coordinación externa.",
    },
    {
      ambito: "Exposición de infraestructura dispersa",
      nivel: "MEDIO-ALTA",
      prioridad: "P3",
      recomendacion:
        "revisar activos fuera del núcleo principal: bocaminas, depósitos, ductos, vías, instalaciones auxiliares y puntos de acceso secundarios.",
    },
  ],
  sur: [
    {
      ambito: "Minería ilegal + capacidad armada",
      nivel: "CRÍTICA EN FOCOS ESPECÍFICOS",
      prioridad: "P1",
      recomendacion:
        "elevar el análisis previo de rutas, transporte, personal clave y puntos de exposición en corredores donde convergen economías ilícitas.",
    },
    {
      ambito: "Conflictividad comunitaria",
      nivel: "ALTA",
      prioridad: "P2",
      recomendacion:
        "desarrollar señales tempranas antes de que una controversia migre hacia bloqueo, ocupación o interrupción del tránsito.",
    },
    {
      ambito: "Redes logísticas ilegales",
      nivel: "ALTA",
      prioridad: "P2",
      recomendacion:
        "observar combustible, maquinaria, transporte y movimientos recurrentes como indicadores de actividad y no únicamente el punto de extracción.",
    },
  ],
};

// ── 06 · EXPERIENCIA K2 ─────────────────────────────────────────────────
/** Idéntico en los tres reportes. */
export const experienciaK2: ExperienciaK2 = {
  titulo: "+10 años protegiendo operaciones críticas",
  texto:
    "K2 integra seguridad en campo, monitoreo, prevención e inteligencia para reducir exposición y preservar la continuidad de operaciones en entornos complejos.",
};

// ── 07 · METODOLOGÍA Y FUENTES ──────────────────────────────────────────
/**
 * Cierre metodológico, COMÚN a las tres zonas. Se conserva la variante del
 * reporte Norte porque es la única que lista los criterios observados.
 * Nota: la portada del documento Norte dice "Corte de información: 15 de
 * agosto", pero su propia sección 07 y los otros dos reportes dicen 14 de
 * agosto; se usa 14, que es la fecha coincidente.
 */
export const metodologia: MetodologiaReporte = {
    fechaCorte: "14 de agosto de 2026.",
    ventanaTemporal: "acontecimientos publicados durante los últimos 45 días.",
    fuentes:
      "entidades gubernamentales, reguladores, fiscalías, organismos públicos nacionales y fuentes oficiales extranjeras.",
    criterios: [
      "Recencia.",
      "Severidad.",
      "Capacidad de violencia.",
      "Persistencia territorial.",
      "Impacto potencial sobre continuidad.",
      "Riesgo para personas y activos.",
      "Intervención de autoridades.",
    ],
    notas: [
      "Las secciones denominadas “Lectura K2” y las clasificaciones de nivel de riesgo representan análisis e interpretación del equipo K2 a partir de los hechos publicados por las fuentes citadas.",
    ],
  };
