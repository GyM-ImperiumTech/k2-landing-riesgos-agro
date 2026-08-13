import type { NoticiaReporte, ZonaMinera } from "@/types/k2";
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
// ============================================================

export const noticiasPorZona: Record<ZonaMinera, NoticiaReporte[]> = {
  norte: [
    {
      titulo: "Comunidades de Cajamarca anuncian paro preventivo en corredor minero",
      resumen: "Dirigentes locales convocan a un paro de 48 horas exigiendo mesa de diálogo por compromisos ambientales pendientes. Se reportan bloqueos parciales en accesos secundarios.",
      fecha: "2026-08-06",
      fuente: "Diario regional Panorama Cajamarquino",
      prioridad: "P2",
      region: "Cajamarca",
      imagen: norte1,
    },
    {
      titulo: "Fiscalización ambiental refuerza monitoreo de calidad de agua en La Libertad",
      resumen: "La autoridad sectorial anunció visitas de supervisión no anunciadas a operaciones cercanas a cuencas hídricas de la región durante agosto.",
      fecha: "2026-08-04",
      fuente: "OEFA — Nota de prensa",
      prioridad: "P3",
      region: "La Libertad",
      imagen: norte2,
    },
    {
      titulo: "Incidentes de robo de combustible en vías de acceso a operaciones de Piura",
      resumen: "Policía reporta tres intervenciones en el último mes por sustracción de combustible a unidades de transporte que abastecen operaciones mineras de la zona.",
      fecha: "2026-07-30",
      fuente: "Policía Nacional del Perú — Piura",
      prioridad: "P3",
      region: "Piura",
      imagen: norte3,
    },
    {
      titulo: "Amazonas: reportan intento de invasión en zona de amortiguamiento de operación minera",
      resumen: "Personal de seguridad detectó el ingreso de un grupo no identificado a terrenos colindantes con la concesión; se activó protocolo de contención sin incidentes mayores.",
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
      fecha: "2026-08-07",
      fuente: "Correo — Edición Junín",
      prioridad: "P2",
      region: "Junín",
      imagen: centro1,
    },
    {
      titulo: "Lima: nueva norma municipal exige permisos adicionales de transporte de carga pesada",
      resumen: "Municipalidades del corredor logístico central publicaron ordenanza que añade requisitos de horario para el traslado de minerales hacia el puerto.",
      fecha: "2026-08-05",
      fuente: "El Peruano",
      prioridad: "P3",
      region: "Lima",
      imagen: centro2,
    },
    {
      titulo: "Áncash: alerta por movimientos sísmicos leves cerca de zonas de operación",
      resumen: "El Instituto Geofísico reportó una serie de sismos de baja intensidad en la región; no se reportan daños, pero se recomienda monitoreo de taludes.",
      fecha: "2026-08-02",
      fuente: "IGP — Reporte sísmico",
      prioridad: "P4",
      region: "Áncash",
      imagen: centro3,
    },
    {
      titulo: "Pasco: comunidad exige mesa de diálogo por presunta afectación a fuente de agua",
      resumen: "Dirigentes locales solicitan la intervención de la autoridad ambiental antes de escalar a medidas de fuerza; no se reportan bloqueos por el momento.",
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
      fecha: "2026-08-06",
      fuente: "La República — Sur",
      prioridad: "P2",
      region: "Arequipa",
      imagen: sur1,
    },
    {
      titulo: "Puno: persisten tensiones sociales en el corredor vial sur tras protestas de julio",
      resumen: "Analistas locales advierten posibilidad de nuevas movilizaciones vinculadas a demandas postergadas de comunidades altiplánicas.",
      fecha: "2026-08-03",
      fuente: "Los Andes — Puno",
      prioridad: "P2",
      region: "Puno",
      imagen: sur2,
    },
    {
      titulo: "Cusco: refuerzan seguridad vial tras incremento de asaltos a unidades de carga",
      resumen: "Autoridades regionales coordinan con la PNP mayor presencia en tramos identificados como de alto riesgo para el transporte de insumos.",
      fecha: "2026-07-29",
      fuente: "Diario Sin Fronteras — Cusco",
      prioridad: "P3",
      region: "Cusco",
      imagen: sur3,
    },
    {
      titulo: "Moquegua: avanza diálogo entre autoridades regionales y sector minero por infraestructura vial",
      resumen: "Gobierno regional y gremio minero acuerdan mesa de trabajo conjunta para el mantenimiento de vías compartidas.",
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
    fecha: "2026-08-08",
    fuente: "Reuters",
    prioridad: "P4",
    imagen: global1,
    palabraClave: "USD 4.20/lb",
  },
  {
    titulo: "Nuevas guías internacionales de debida diligencia en cadenas de suministro mineras",
    resumen: "Organismos multilaterales publican recomendaciones actualizadas sobre trazabilidad y derechos humanos en operaciones extractivas, con posible impacto regulatorio en Perú.",
    fecha: "2026-08-05",
    fuente: "ICMM — International Council on Mining and Metals",
    prioridad: "P3",
    imagen: global2,
    palabraClave: "debida diligencia",
  },
  {
    titulo: "Aumentan incidentes de ciberseguridad dirigidos a operadores mineros en la región",
    resumen: "Firmas de ciberseguridad reportan un incremento de intentos de intrusión a sistemas de control industrial (OT) en compañías mineras de Latinoamérica.",
    fecha: "2026-08-01",
    palabraClave: "ciberseguridad",
    fuente: "Bloomberg Línea",
    prioridad: "P3",
    imagen: global3,
  },
];

export const analisisPorZona: Record<ZonaMinera, string> = {
  norte: "La conflictividad social en el corredor norte se mantiene en un nivel moderado, concentrada en demandas ambientales y de fiscalización hídrica. No se proyectan bloqueos prolongados en las próximas semanas, pero la fiscalización reforzada en La Libertad y los incidentes de robo de combustible en Piura sugieren mantener vigilancia sobre la cadena logística terrestre.",
  centro: "El foco de riesgo en la zona centro está en el transporte de carga: la amenaza de bloqueo en Junín y la nueva ordenanza en Lima pueden generar sobrecostos y demoras si no se anticipan rutas alternas. El evento sísmico en Áncash es de baja severidad, pero conviene monitorear su evolución.",
  sur: "La zona sur concentra el nivel de riesgo más alto del país por la persistencia de tensiones sociales heredadas de julio en Puno y las demandas hídricas en Arequipa. Se proyecta que estas tensiones puedan escalar hacia movilizaciones puntuales en las próximas semanas, en paralelo a un entorno de mayor inseguridad vial en Cusco.",
};

export const recomendacionesSeguridad: string[] = [
  "Mantener actualizado el mapeo de actores sociales y canales de diálogo con comunidades del entorno de la operación.",
  "Revisar y diversificar rutas logísticas alternas ante posibles bloqueos o restricciones de tránsito.",
  "Reforzar protocolos de seguridad para el transporte de combustible e insumos en tramos identificados como de mayor incidencia delictiva.",
  "Coordinar con la autoridad policial local la vigilancia de tramos críticos, especialmente en zonas con antecedentes recientes de asaltos.",
  "Revisar controles de ciberseguridad en sistemas de control industrial (OT), dado el incremento regional de intentos de intrusión.",
  "Actualizar los planes de contingencia ante eventos naturales (sismos, lluvias) en las regiones donde se reportan alertas.",
];
