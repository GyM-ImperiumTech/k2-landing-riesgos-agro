// Umbral mínimo de suscriptores activos para habilitar generación/envío de entregables.
export const MIN_SUSCRIPTORES_ENTREGABLES = 10;

// Verticales operativas de K2 Risk. Solo 3, con foco en inteligencia de seguridad.
export const SECTORES_K2: { key: string; label: string; match: string[] }[] = [
  {
    key: "mineria",
    label: "Minería",
    match: ["mineria", "minería", "minera", "minero", "concesion", "comunidad campesina", "corredor minero"],
  },
  {
    key: "agroindustria",
    label: "Agroindustria",
    match: ["agro", "agroindustria", "agroexport", "fundo", "packing", "cultivo", "riego"],
  },
  {
    key: "lima_metropolitana",
    label: "Lima Metropolitana",
    match: ["lima", "callao", "metropolitana", "lima_metropolitana"],
  },
];
