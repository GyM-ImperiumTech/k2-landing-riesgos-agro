import type {
  LecturaRegionalK2,
  MetodologiaReporte,
  NoticiaReporte,
  PanoramaRiesgoZona,
  ProyeccionRiesgo,
  ZonaMinera,
  ZonaRiesgoActivo,
} from "@/types/k2";
import norte1 from "@/assets/noticias/norte-1.jpg";
import norte2 from "@/assets/noticias/norte-2.jpg";
import norte3 from "@/assets/noticias/norte-3.jpg";
import norte4 from "@/assets/noticias/norte-4.jpg";
import centro1 from "@/assets/noticias/centro-1.jpg";
import centro2 from "@/assets/noticias/centro-2.jpg";
import centro3 from "@/assets/noticias/centro-3.jpg";
import centro4 from "@/assets/noticias/centro-4.jpg";
import sur1 from "@/assets/noticias/sur-1.jpg";
import sur2 from "@/assets/noticias/sur-2.jpg";
import sur3 from "@/assets/noticias/sur-3.jpg";
import sur4 from "@/assets/noticias/sur-4.jpg";
import global1 from "@/assets/noticias/global-1.jpg";
import global2 from "@/assets/noticias/global-2.jpg";
import global3 from "@/assets/noticias/global-3.jpg";

// ============================================================
// Contenido de referencia para el reporte de prospección minera.
// El analista debe reemplazar estas noticias, el análisis y las
// recomendaciones con la curaduría real antes de enviar cada envío.
// Imágenes: fotografías reales de K2 (agentes/operación), uso ilustrativo
// del contexto de la zona — no son fotos del incidente puntual descrito.
// `detalle`: contenido ampliado para el popup — no repite `resumen`, lo
// continúa (contexto adicional, respuesta de autoridades, recomendación).
// ============================================================

export const noticiasPorZona: Record<ZonaMinera, NoticiaReporte[]> = {
  norte: [
    {
      titulo: "Comunidades de Cajamarca anuncian paro preventivo en corredor minero",
      resumen: "Dirigentes locales convocan a un paro de 48 horas exigiendo mesa de diálogo por compromisos ambientales pendientes. Se reportan bloqueos parciales en accesos secundarios.",
      detalle: "El comité de lucha fijó el inicio de la medida para el próximo lunes si la empresa operadora no confirma una reunión con autoridades sectoriales antes del fin de semana. Fuentes locales señalan que los puntos de bloqueo previstos son los accesos secundarios hacia el campamento, no la vía principal. K2 recomienda activar el protocolo de rutas alternas y reforzar la coordinación con la comisaría del sector.",
      fecha: "2026-08-06",
      fuente: "Diario regional Panorama Cajamarquino",
      prioridad: "P2",
      region: "Cajamarca",
      imagen: norte1,
    },
    {
      titulo: "Fiscalización ambiental refuerza monitoreo de calidad de agua en La Libertad",
      resumen: "La autoridad sectorial anunció visitas de supervisión no anunciadas a operaciones cercanas a cuencas hídricas de la región durante agosto.",
      detalle: "Las inspecciones forman parte de un plan nacional de fiscalización hídrica que la autoridad viene aplicando desde julio en operaciones extractivas de la costa norte, con prioridad en puntos de vertimiento y límites máximos permisibles. No se han registrado sanciones previas en esta operación. Se recomienda mantener actualizada la documentación ambiental ante una eventual visita sin previo aviso.",
      fecha: "2026-08-04",
      fuente: "OEFA — Nota de prensa",
      prioridad: "P3",
      region: "La Libertad",
      imagen: norte2,
    },
    {
      titulo: "Incidentes de robo de combustible en vías de acceso a operaciones de Piura",
      resumen: "Policía reporta tres intervenciones en el último mes por sustracción de combustible a unidades de transporte que abastecen operaciones mineras de la zona.",
      detalle: "Los incidentes se concentran en un tramo de unos 40 kilómetros donde las unidades reducen velocidad por el estado de la vía. La PNP reforzó patrullajes nocturnos, pero las empresas de transporte contratadas reportan que el problema persiste. K2 recomienda evaluar GPS con alerta de desvío y candados de seguridad adicionales en los tanques de combustible.",
      fecha: "2026-07-30",
      fuente: "Policía Nacional del Perú — Piura",
      prioridad: "P3",
      region: "Piura",
      imagen: norte3,
    },
    {
      titulo: "Amazonas: reportan intento de invasión en zona de amortiguamiento de operación minera",
      resumen: "Personal de seguridad detectó el ingreso de un grupo no identificado a terrenos colindantes con la concesión; se activó protocolo de contención sin incidentes mayores.",
      detalle: "El grupo se retiró voluntariamente tras el contacto con el personal de seguridad, sin daños a la infraestructura ni enfrentamientos. La zona de amortiguamiento registró incidentes similares en los últimos seis meses, generalmente vinculados a minería informal en las inmediaciones. Se recomienda reforzar la vigilancia perimetral nocturna en el sector.",
      fecha: "2026-08-01",
      fuente: "Radio Programas — Corresponsalía Amazonas",
      prioridad: "P2",
      region: "Amazonas",
      imagen: norte4,
    },
  ],
  centro: [
    {
      titulo: "Junín: transportistas anuncian bloqueo de vía nacional por peaje minero",
      resumen: "Gremio de transportistas de carga pesada amenaza con bloquear el tramo que conecta con la operación si no se revisa el cobro de peaje adicional.",
      detalle: "El gremio solicitó una mesa de trabajo con la concesionaria vial antes de concretar la medida, prevista para inicios de la próxima semana. De confirmarse, el tramo afectado es la única vía de acceso terrestre para el transporte de insumos hacia la operación. K2 recomienda coordinar con anticipación el abastecimiento de insumos críticos y evaluar rutas alternas.",
      fecha: "2026-08-07",
      fuente: "Correo — Edición Junín",
      prioridad: "P2",
      region: "Junín",
      imagen: centro1,
    },
    {
      titulo: "Lima: nueva norma municipal exige permisos adicionales de transporte de carga pesada",
      resumen: "Municipalidades del corredor logístico central publicaron ordenanza que añade requisitos de horario para el traslado de minerales hacia el puerto.",
      detalle: "La ordenanza restringe el tránsito de carga pesada en horario diurno dentro del casco urbano, lo que podría generar demoras en la cadena logística hacia el puerto si no se ajustan los cronogramas de despacho. Empresas del sector ya solicitaron una prórroga de adecuación. Se recomienda revisar los contratos de transporte vigentes para incorporar los nuevos horarios permitidos.",
      fecha: "2026-08-05",
      fuente: "El Peruano",
      prioridad: "P3",
      region: "Lima",
      imagen: centro2,
    },
    {
      titulo: "Áncash: alerta por movimientos sísmicos leves cerca de zonas de operación",
      resumen: "El Instituto Geofísico reportó una serie de sismos de baja intensidad en la región; no se reportan daños, pero se recomienda monitoreo de taludes.",
      detalle: "Los movimientos no superaron los 4.5 grados y no están asociados a fallas activas conocidas en el área de la operación. El IGP mantiene vigilancia de rutina, sin alertas adicionales. Como medida preventiva, se recomienda una inspección visual de taludes y estructuras de contención en las próximas semanas.",
      fecha: "2026-08-02",
      fuente: "IGP — Reporte sísmico",
      prioridad: "P4",
      region: "Áncash",
      imagen: centro3,
    },
    {
      titulo: "Pasco: comunidad exige mesa de diálogo por presunta afectación a fuente de agua",
      resumen: "Dirigentes locales solicitan la intervención de la autoridad ambiental antes de escalar a medidas de fuerza; no se reportan bloqueos por el momento.",
      detalle: "La comunidad afirma haber notado cambios en la turbidez de una quebrada cercana, aunque no cuenta con un análisis técnico que lo confirme. La empresa ofreció facilitar un monitoreo participativo del agua como primer paso de diálogo. K2 recomienda documentar el estado actual de los puntos de monitoreo ambiental antes de cualquier reunión formal.",
      fecha: "2026-08-03",
      fuente: "Correo — Edición Pasco",
      prioridad: "P2",
      region: "Pasco",
      imagen: centro4,
    },
  ],
  sur: [
    {
      titulo: "Arequipa: comité de regantes solicita reunión urgente por uso de agua",
      resumen: "Organización de regantes del valle pide a la autoridad de aguas convocar una mesa técnica antes de la temporada de siembra.",
      detalle: "El pedido responde a la preocupación por la disponibilidad de agua en la próxima campaña agrícola, en un año de menor precipitación registrada. La autoridad de aguas señaló que evaluará la solicitud en los próximos días. No se han registrado medidas de protesta hasta el momento, pero se recomienda seguimiento cercano a la respuesta oficial.",
      fecha: "2026-08-06",
      fuente: "La República — Sur",
      prioridad: "P2",
      region: "Arequipa",
      imagen: sur1,
    },
    {
      titulo: "Puno: persisten tensiones sociales en el corredor vial sur tras protestas de julio",
      resumen: "Analistas locales advierten posibilidad de nuevas movilizaciones vinculadas a demandas postergadas de comunidades altiplánicas.",
      detalle: "Las demandas se refieren a compromisos de inversión social que quedaron pendientes tras las protestas de julio y que, según dirigentes, no habrían tenido avances concretos. Se maneja como fecha tentativa el próximo aniversario de la comunidad, sin convocatoria formal aún. K2 recomienda mantener actualizado el mapeo de actores sociales de la zona.",
      fecha: "2026-08-03",
      fuente: "Los Andes — Puno",
      prioridad: "P2",
      region: "Puno",
      imagen: sur2,
    },
    {
      titulo: "Cusco: refuerzan seguridad vial tras incremento de asaltos a unidades de carga",
      resumen: "Autoridades regionales coordinan con la PNP mayor presencia en tramos identificados como de alto riesgo para el transporte de insumos.",
      detalle: "Los asaltos reportados se concentran en tramos con poca visibilidad y escasa señal de telefonía móvil, lo que dificulta la respuesta oportuna. La PNP anunció puntos de control adicionales, aunque la cobertura completa del corredor tomará algunas semanas. Se recomienda evaluar convoyes con escolta para insumos de alto valor mientras se refuerza la vigilancia.",
      fecha: "2026-07-29",
      fuente: "Diario Sin Fronteras — Cusco",
      prioridad: "P3",
      region: "Cusco",
      imagen: sur3,
    },
    {
      titulo: "Moquegua: avanza diálogo entre autoridades regionales y sector minero por infraestructura vial",
      resumen: "Gobierno regional y gremio minero acuerdan mesa de trabajo conjunta para el mantenimiento de vías compartidas.",
      detalle: "El acuerdo busca un cronograma conjunto de mantenimiento para vías usadas tanto por la actividad minera como por la agricultura local, fuente de tensión en años anteriores por el deterioro acelerado del pavimento. La primera reunión técnica quedó programada para las próximas semanas — uno de los pocos casos de la región donde el diálogo avanza sin mediar un conflicto activo.",
      fecha: "2026-07-28",
      fuente: "Correo — Edición Moquegua",
      prioridad: "P4",
      region: "Moquegua",
      imagen: sur4,
    },
  ],
};

export const noticiasGlobales: NoticiaReporte[] = [
  {
    titulo: "Precio del cobre se mantiene por encima de los USD 4.20/lb ante demanda de China",
    resumen: "Analistas internacionales proyectan estabilidad en el corto plazo, con presión al alza si continúan las restricciones de oferta en Sudamérica.",
    detalle: "La cotización se mantiene sobre este umbral hace tres semanas, impulsada por la demanda sostenida de China y por interrupciones de suministro en otras operaciones de la región. Analistas señalan que una escalada de conflictividad social en corredores mineros peruanos podría reforzar esta tendencia al reducir aún más la oferta disponible. Un precio sostenido incrementa además el atractivo del mineral y, con ello, el riesgo de sustracción en tránsito.",
    fecha: "2026-08-08",
    fuente: "Reuters",
    prioridad: "P4",
    imagen: global1,
    palabraClave: "USD 4.20/lb",
  },
  {
    titulo: "Nuevas guías internacionales de debida diligencia en cadenas de suministro mineras",
    resumen: "Organismos multilaterales publican recomendaciones actualizadas sobre trazabilidad y derechos humanos en operaciones extractivas, con posible impacto regulatorio en Perú.",
    detalle: "Las guías amplían las expectativas sobre trazabilidad y debida diligencia en derechos humanos, con énfasis en la relación con comunidades del entorno de la operación. Se espera que compradores internacionales de mineral comiencen a exigir evidencia de cumplimiento como parte de sus propios procesos de certificación. Empresas con esquemas de seguridad y relacionamiento comunitario ya documentados estarán mejor posicionadas ante este requerimiento.",
    fecha: "2026-08-05",
    fuente: "ICMM — International Council on Mining and Metals",
    prioridad: "P3",
    imagen: global2,
    palabraClave: "debida diligencia",
  },
  {
    titulo: "Aumentan incidentes de ciberseguridad dirigidos a operadores mineros en la región",
    resumen: "Firmas de ciberseguridad reportan un incremento de intentos de intrusión a sistemas de control industrial (OT) en compañías mineras de Latinoamérica.",
    detalle: "Los intentos identificados se dirigen principalmente a sistemas de monitoreo y control de procesos, buscando explotar equipos con software desactualizado o credenciales por defecto. Ningún incidente reportado ha resultado en una interrupción operativa confirmada, pero el número de intentos casi se duplicó respecto al trimestre anterior. Se recomienda revisar accesos remotos a sistemas OT y aislarlos, en lo posible, de la red corporativa general.",
    fecha: "2026-08-01",
    palabraClave: "ciberseguridad",
    fuente: "Bloomberg Línea",
    prioridad: "P3",
    imagen: global3,
  },
];

// ============================================================
// "Panorama de Riesgo" — resumen ejecutivo de apertura del reporte, con la
// noticia más relevante del periodo al costado. Réplica de la plantilla
// oficial: párrafo con cifras/frases clave resaltadas en cian + 3 factores.
// TODO: la foto de la `destacada` debe ser la del incidente real; por ahora
// reutiliza una foto de operación de K2 como referencia visual.
// ============================================================
export const panoramaPorZona: Record<ZonaMinera, PanoramaRiesgoZona> = {
  norte: {
    intro: [
      { texto: "El sector minero peruano enfrenta en agosto 2026 un escenario de riesgo elevado marcado por " },
      { texto: "la convergencia de tres factores", destacado: true },
      { texto: ":" },
    ],
    factores: [
      "Conflictividad social activa en zonas de alta producción.",
      "Escalada de ataques de minería ilegal organizada en Pataz.",
      "Vacío de gobernanza en el contexto del proceso electoral.",
    ],
    cierre: [
      { texto: "La PCM reporta " },
      { texto: "46 conflictos sociales activos", destacado: true },
      { texto: " vinculados al sector minero, de los cuales " },
      { texto: "6 son de riesgo crítico", destacado: true },
      { texto: " y " },
      { texto: "39 de riesgo inminente", destacado: true },
      { texto: "." },
    ],
    destacada: {
      imagen: norte2,
      lugar: "Pataz, La Libertad",
      fecha: "Junio 2026",
      pie: "Sujetos no identificados atentaron con explosivos contra las oficinas administrativas de Santa María en Pataz, dejando 2 heridos y daños en instalaciones.",
    },
  },
  centro: {
    intro: [
      { texto: "El corredor minero central enfrenta en agosto 2026 un escenario de riesgo elevado concentrado en " },
      { texto: "la cadena logística terrestre", destacado: true },
      { texto: ", marcado por tres factores:" },
    ],
    factores: [
      "Amenaza de bloqueo de vías nacionales por gremios de transporte.",
      "Nuevas restricciones municipales al tránsito de carga pesada.",
      "Presión social por demandas hídricas sin resolver en Pasco.",
    ],
    cierre: [
      { texto: "La PCM reporta " },
      { texto: "46 conflictos sociales activos", destacado: true },
      { texto: " vinculados al sector minero a nivel nacional; en la zona centro se concentran " },
      { texto: "12 casos", destacado: true },
      { texto: ", de los cuales " },
      { texto: "2 son de riesgo crítico", destacado: true },
      { texto: "." },
    ],
    destacada: {
      imagen: centro1,
      lugar: "Junín",
      fecha: "Agosto 2026",
      pie: "El gremio de transportistas de carga pesada anunció el bloqueo del tramo que conecta con la operación si no se revisa el cobro de peaje adicional.",
    },
  },
  sur: {
    intro: [
      { texto: "La zona sur concentra en agosto 2026 " },
      { texto: "el nivel de riesgo más alto del país", destacado: true },
      { texto: ", marcado por la convergencia de tres factores:" },
    ],
    factores: [
      "Tensiones sociales heredadas de las protestas de julio en Puno.",
      "Demandas hídricas activas de comités de regantes en Arequipa.",
      "Incremento de asaltos a unidades de carga en el corredor vial sur.",
    ],
    cierre: [
      { texto: "La PCM reporta " },
      { texto: "46 conflictos sociales activos", destacado: true },
      { texto: " vinculados al sector minero a nivel nacional; en la zona sur se concentran " },
      { texto: "18 casos", destacado: true },
      { texto: ", de los cuales " },
      { texto: "4 son de riesgo crítico", destacado: true },
      { texto: "." },
    ],
    destacada: {
      imagen: sur2,
      lugar: "Puno",
      fecha: "Agosto 2026",
      pie: "Analistas locales advierten la posibilidad de nuevas movilizaciones en el corredor vial sur, vinculadas a compromisos de inversión social pendientes tras las protestas de julio.",
    },
  },
};

// "Alertas estratégicas del entorno" — las 4 noticias clave del mes por zona
// (grilla de 4 tarjetas, popup con el detalle al hacer clic).
export const alertasPorZona: Record<ZonaMinera, NoticiaReporte[]> = {
  norte: [
    {
      titulo: "Explosivos contra oficinas administrativas de operación en Pataz",
      resumen: "Sujetos no identificados detonaron carga explosiva contra instalaciones administrativas; se reportan 2 heridos y daños materiales.",
      detalle: "El ataque se produjo de madrugada, cuando solo había personal de seguridad y administrativo en las instalaciones. La PNP y el Ministerio Público abrieron investigación por presunta vinculación con redes de minería ilegal que operan en la zona. Es el tercer ataque registrado en el distrito en dos meses, un patrón que sugiere acción organizada y no incidentes aislados.",
      fecha: "2026-08-09",
      fuente: "Ministerio Público — Nota de prensa",
      prioridad: "P1",
      region: "La Libertad",
      imagen: norte2,
    },
    {
      titulo: "Comunidades de Cajamarca anuncian paro preventivo de 48 horas",
      resumen: "Dirigentes locales convocan un paro exigiendo mesa de diálogo por compromisos ambientales pendientes, con bloqueos parciales previstos.",
      detalle: "El comité de lucha fijó el inicio de la medida para el próximo lunes si la empresa operadora no confirma una reunión con autoridades sectoriales antes del fin de semana. Los puntos de bloqueo previstos son los accesos secundarios hacia el campamento, no la vía principal.",
      fecha: "2026-08-06",
      fuente: "Diario regional Panorama Cajamarquino",
      prioridad: "P2",
      region: "Cajamarca",
      imagen: norte1,
    },
    {
      titulo: "Intento de invasión en zona de amortiguamiento en Amazonas",
      resumen: "Personal de seguridad detectó el ingreso de un grupo no identificado a terrenos colindantes con la concesión; se activó el protocolo de contención.",
      detalle: "El grupo se retiró voluntariamente tras el contacto con el personal de seguridad, sin daños a la infraestructura ni enfrentamientos. La zona registró incidentes similares en los últimos seis meses, generalmente vinculados a minería informal en las inmediaciones.",
      fecha: "2026-08-01",
      fuente: "Radio Programas — Corresponsalía Amazonas",
      prioridad: "P2",
      region: "Amazonas",
      imagen: norte4,
    },
    {
      titulo: "Tres intervenciones por robo de combustible en vías de Piura",
      resumen: "La Policía reporta tres operativos en el último mes por sustracción de combustible a unidades que abastecen operaciones mineras.",
      detalle: "Los incidentes se concentran en un tramo de unos 40 kilómetros donde las unidades reducen velocidad por el estado de la vía. La PNP reforzó patrullajes nocturnos, pero las empresas de transporte contratadas reportan que el problema persiste.",
      fecha: "2026-07-30",
      fuente: "Policía Nacional del Perú — Piura",
      prioridad: "P3",
      region: "Piura",
      imagen: norte3,
    },
  ],
  centro: [
    {
      titulo: "Transportistas anuncian bloqueo de vía nacional en Junín",
      resumen: "El gremio de carga pesada amenaza con bloquear el tramo que conecta con la operación si no se revisa el cobro de peaje adicional.",
      detalle: "El gremio solicitó una mesa de trabajo con la concesionaria vial antes de concretar la medida, prevista para inicios de la próxima semana. De confirmarse, el tramo afectado es la única vía de acceso terrestre para el transporte de insumos hacia la operación.",
      fecha: "2026-08-07",
      fuente: "Correo — Edición Junín",
      prioridad: "P2",
      region: "Junín",
      imagen: centro1,
    },
    {
      titulo: "Comunidad de Pasco exige mesa de diálogo por fuente de agua",
      resumen: "Dirigentes locales solicitan la intervención de la autoridad ambiental antes de escalar a medidas de fuerza; sin bloqueos por el momento.",
      detalle: "La comunidad afirma haber notado cambios en la turbidez de una quebrada cercana, aunque no cuenta con un análisis técnico que lo confirme. La empresa ofreció facilitar un monitoreo participativo del agua como primer paso de diálogo.",
      fecha: "2026-08-03",
      fuente: "Correo — Edición Pasco",
      prioridad: "P2",
      region: "Pasco",
      imagen: centro4,
    },
    {
      titulo: "Nueva ordenanza restringe horarios de carga pesada hacia el puerto",
      resumen: "Municipalidades del corredor logístico central añaden requisitos de horario para el traslado de minerales hacia el puerto.",
      detalle: "La ordenanza restringe el tránsito de carga pesada en horario diurno dentro del casco urbano, lo que podría generar demoras en la cadena logística si no se ajustan los cronogramas de despacho. Empresas del sector ya solicitaron una prórroga de adecuación.",
      fecha: "2026-08-05",
      fuente: "El Peruano",
      prioridad: "P3",
      region: "Lima",
      imagen: centro2,
    },
    {
      titulo: "Alerta por movimientos sísmicos leves cerca de operaciones en Áncash",
      resumen: "El Instituto Geofísico reportó una serie de sismos de baja intensidad; no hay daños, pero se recomienda monitoreo de taludes.",
      detalle: "Los movimientos no superaron los 4.5 grados y no están asociados a fallas activas conocidas en el área de la operación. El IGP mantiene vigilancia de rutina, sin alertas adicionales.",
      fecha: "2026-08-02",
      fuente: "IGP — Reporte sísmico",
      prioridad: "P4",
      region: "Áncash",
      imagen: centro3,
    },
  ],
  sur: [
    {
      titulo: "Persisten tensiones sociales en el corredor vial sur en Puno",
      resumen: "Analistas locales advierten la posibilidad de nuevas movilizaciones vinculadas a demandas postergadas de comunidades altiplánicas.",
      detalle: "Las demandas se refieren a compromisos de inversión social que quedaron pendientes tras las protestas de julio y que, según dirigentes, no habrían tenido avances concretos. Se maneja como fecha tentativa el próximo aniversario de la comunidad, sin convocatoria formal aún.",
      fecha: "2026-08-03",
      fuente: "Los Andes — Puno",
      prioridad: "P1",
      region: "Puno",
      imagen: sur2,
    },
    {
      titulo: "Comité de regantes de Arequipa solicita reunión urgente por agua",
      resumen: "La organización de regantes del valle pide a la autoridad de aguas convocar una mesa técnica antes de la temporada de siembra.",
      detalle: "El pedido responde a la preocupación por la disponibilidad de agua en la próxima campaña agrícola, en un año de menor precipitación registrada. La autoridad de aguas señaló que evaluará la solicitud en los próximos días.",
      fecha: "2026-08-06",
      fuente: "La República — Sur",
      prioridad: "P2",
      region: "Arequipa",
      imagen: sur1,
    },
    {
      titulo: "Refuerzan seguridad vial en Cusco tras asaltos a unidades de carga",
      resumen: "Autoridades regionales coordinan con la PNP mayor presencia en tramos identificados como de alto riesgo para el transporte de insumos.",
      detalle: "Los asaltos reportados se concentran en tramos con poca visibilidad y escasa señal de telefonía móvil, lo que dificulta la respuesta oportuna. La PNP anunció puntos de control adicionales, aunque la cobertura completa del corredor tomará algunas semanas.",
      fecha: "2026-07-29",
      fuente: "Diario Sin Fronteras — Cusco",
      prioridad: "P3",
      region: "Cusco",
      imagen: sur3,
    },
    {
      titulo: "Avanza diálogo por infraestructura vial compartida en Moquegua",
      resumen: "El gobierno regional y el gremio minero acuerdan una mesa de trabajo conjunta para el mantenimiento de vías compartidas.",
      detalle: "El acuerdo busca un cronograma conjunto de mantenimiento para vías usadas tanto por la actividad minera como por la agricultura local, fuente de tensión en años anteriores. Es uno de los pocos casos de la región donde el diálogo avanza sin mediar un conflicto activo.",
      fecha: "2026-07-28",
      fuente: "Correo — Edición Moquegua",
      prioridad: "P4",
      region: "Moquegua",
      imagen: sur4,
    },
  ],
};

// ============================================================
// "Zonas de Riesgo Activo — Minería Perú": panorama nacional (no depende de
// la zona del destinatario), calcado de la plantilla oficial. Cada entrada
// pinta su departamento con el color de criticidad y se conecta con una caja
// de detalle a un costado del mapa.
// ============================================================
export const zonasRiesgoActivo: ZonaRiesgoActivo[] = [
  {
    region: "La Libertad",
    titulo: "La Libertad - Pataz",
    prioridad: "P1",
    lado: "left",
    cuerpo: [
      { texto: "Guerra territorial por oro, " },
      { texto: "52 homicidios en 2025, 13 trabajadores de seguridad asesinados", destacado: true },
      { texto: " en un socavón, estado de emergencia prorrogado, " },
      { texto: "~200 socavones ilegales.", destacado: true },
    ],
  },
  {
    region: "Pasco",
    titulo: "Pasco - Machcan – Yarusyacán",
    prioridad: "P2",
    lado: "right",
    cuerpo: [
      { texto: "Asalto armado a mina formal en nov-2025, " },
      { texto: "robo de 25 toneladas de concentrado con oro, 5 agentes heridos.", destacado: true },
    ],
  },
  {
    region: "Madre de Dios",
    titulo: "Madre de Dios",
    prioridad: "P2",
    lado: "right",
    cuerpo: [
      { texto: "Minería aluvial ilegal y lavado de activos, banda “Guardianes de la Trocha” en La Pampa, " },
      { texto: "+S/13.5 M en interdicción de equipos.", destacado: true },
    ],
  },
  {
    region: "Apurímac",
    titulo: "Apurímac - Cotabambas",
    prioridad: "P3",
    lado: "left",
    cuerpo: [
      { texto: "Bloqueos del corredor sur", destacado: true },
      { texto: " (+400 días desde 2016), " },
      { texto: "ataque en Cotabambas y Grau", destacado: true },
      { texto: " en mayo-2025 " },
      { texto: "(38 heridos)", destacado: true },
      { texto: ", 324 km del corredor cruzando ~37 comunidades." },
    ],
  },
  {
    region: "Cusco",
    titulo: "Cusco - Corredor Vial Sur",
    prioridad: "P1",
    lado: "bottom",
    cuerpo: [
      { texto: "Bloqueos en Espinar por la expansión de una mina de cobre: diez comunidades paralizaron el corredor en 2025 exigiendo consulta previa y remediación ambiental, afectando el transporte de mineral." },
    ],
  },
];

export const fuenteZonasRiesgoActivo = "PCM Willaqniki, Defensoría del Pueblo, LaRepublica.pe — Junio–Julio 2026";

// ============================================================
// "Proyecciones y recomendaciones": cada proyeccion lleva su nivel de alerta,
// su nivel cualitativo de tendencia y la recomendacion que le corresponde.
// ============================================================
export const proyeccionesPorZona: Record<ZonaMinera, ProyeccionRiesgo[]> = {
  norte: [
    {
      ambito: "Pataz (La Libertad)",
      prioridad: "P1",
      nivel: "CRÍTICA",
      proyeccion: "Continuidad de los ataques de minería ilegal organizada contra instalaciones y personal, con riesgo de escalamiento pese al estado de emergencia prorrogado.",
      recomendacion: "Reforzar el perímetro y el control de accesos con equipos de reacción, y coordinar de forma permanente con la PNP y el Ministerio Público de la jurisdicción.",
    },
    {
      ambito: "Cajamarca (corredor minero)",
      prioridad: "P2",
      nivel: "ALTA",
      proyeccion: "Paro preventivo de 48 horas con bloqueos parciales en accesos secundarios si no se concreta la mesa de diálogo antes del fin de semana.",
      recomendacion: "Activar el protocolo de rutas alternas y adelantar el abastecimiento de insumos críticos; mantener un canal directo con los dirigentes del comité de lucha.",
    },
    {
      ambito: "Piura (vías de acceso)",
      prioridad: "P3",
      nivel: "MEDIO-ALTA",
      proyeccion: "Persistencia del robo de combustible en el tramo de menor visibilidad, pese al refuerzo de patrullajes nocturnos de la Policía.",
      recomendacion: "Instalar GPS con alerta de desvío y candados de seguridad en tanques, y evaluar convoyes escoltados para el transporte de combustible.",
    },
  ],
  centro: [
    {
      ambito: "Junín (vía nacional)",
      prioridad: "P2",
      nivel: "ALTA",
      proyeccion: "Bloqueo del único acceso terrestre a la operación por el conflicto de peaje con el gremio de transportistas de carga pesada.",
      recomendacion: "Constituir stock de seguridad de insumos críticos antes de la fecha anunciada y participar en la mesa de trabajo con la concesionaria vial.",
    },
    {
      ambito: "Pasco (fuente de agua)",
      prioridad: "P2",
      nivel: "ALTA",
      proyeccion: "Escalamiento a medidas de fuerza si la autoridad ambiental no interviene en el reclamo por la presunta afectación de la quebrada.",
      recomendacion: "Documentar el estado actual de los puntos de monitoreo ambiental y proponer un monitoreo participativo del agua con la comunidad.",
    },
    {
      ambito: "Lima (corredor logístico)",
      prioridad: "P3",
      nivel: "MEDIO-ALTA",
      proyeccion: "Demoras en la cadena logística hacia el puerto por la restricción municipal al tránsito diurno de carga pesada.",
      recomendacion: "Reprogramar las ventanas de despacho al horario permitido y actualizar los contratos de transporte antes del fin del plazo de adecuación.",
    },
  ],
  sur: [
    {
      ambito: "Corredor Vial Sur (Puno)",
      prioridad: "P1",
      nivel: "CRÍTICA",
      proyeccion: "Nuevas movilizaciones y bloqueos en el corredor, arrastradas por los compromisos de inversión social que quedaron pendientes tras las protestas de julio.",
      recomendacion: "Mantener actualizado el mapeo de actores sociales y definir puntos de repliegue seguro para las unidades en tránsito por el corredor.",
    },
    {
      ambito: "Arequipa (valle agrícola)",
      prioridad: "P2",
      nivel: "ALTA",
      proyeccion: "Tensión creciente con el comité de regantes por la disponibilidad de agua al inicio de la campaña de siembra, en un año de menor precipitación.",
      recomendacion: "Anticipar la participación en la mesa técnica de la autoridad de aguas y transparentar los volúmenes de uso autorizados de la operación.",
    },
    {
      ambito: "Cusco (transporte de insumos)",
      prioridad: "P3",
      nivel: "MEDIO-ALTA",
      proyeccion: "Asaltos a unidades de carga en los tramos sin cobertura de telefonía móvil, mientras se completa el despliegue de puntos de control de la PNP.",
      recomendacion: "Evaluar escolta para insumos de alto valor y equipar las unidades con comunicación satelital en los tramos sin señal.",
    },
  ],
};

// ============================================================
// 02 · LECTURA REGIONAL K2 — pendiente de cargar desde los documentos
// editoriales (Reporte Norte / Centro / Sur). La sección solo se renderiza
// para las zonas que ya tengan su lectura, así que dejarlo vacío no rompe
// nada: no se inventa contenido aquí.
// ============================================================
export const lecturaRegionalPorZona: Partial<Record<ZonaMinera, LecturaRegionalK2>> = {};

// ============================================================
// 07 · METODOLOGÍA Y FUENTES — pendiente de cargar desde los documentos
// editoriales. Mientras sea `undefined`, la sección no se muestra.
// ============================================================
export const metodologiaReporte: MetodologiaReporte | undefined = undefined;
