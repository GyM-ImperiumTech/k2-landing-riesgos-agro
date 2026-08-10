import type {
  Config, Deliverable, Delivery,
  RecipientProfile, RiskEvent, Source, User, Subscriber,
  Company,
} from "@/types/k2";

// ============================================================
// K2 — App operativa
// Los datos reales viven en la base de datos (Lovable Cloud).
// Estos arrays quedan vacíos a propósito; el store solo mantiene
// estado de UI local. Las páginas leen desde Supabase.
// ============================================================

export const seedUsers: User[] = [
  { id: "u1", nombre: "Equipo K2 — Administración", email: "admin@k2risk.local", rol: "admin" },
  { id: "u4", nombre: "Gerencia K2", email: "gerencia@k2risk.local", rol: "gerencia" },
];

export const seedProfiles: RecipientProfile[] = [];
export const seedSources: Source[] = [];
export const seedEvents: RiskEvent[] = [];
export const seedDeliverables: Deliverable[] = [];
export const seedDeliveries: Delivery[] = [];
export const seedSubscribers: Subscriber[] = [];
export const seedCompanies: Company[] = [];

export interface DeliverableAnalytics {
  deliverableId: string;
  enviados: number;
  aperturasEstimadas: number;
  lecturasVerificadas: number;
  empresasAlcanzadas: number;
  contactosAlcanzados: number;
  valoracionUtil: number;
}

export const seedDeliverableAnalytics: DeliverableAnalytics[] = [];

export const defaultConfig: Config = {
  modoPruebaActivo: false,
  envioRealPermitido: false,
  emailsPermitidos: [],
  prefijoAsunto: "",
  tokensMarca: { primario: "220 35% 18%", acento: "40 85% 50%", sidebar: "220 30% 10%" },
  reglasFiabilidad: [
    "Fuentes oficiales: la información institucional puede generar alertas según el impacto detectado.",
    "Fuentes especializadas y medios confiables: el sistema busca validación adicional antes de incluirlas en alertas o reportes.",
    "Información no verificable: no se distribuye a suscriptores ni genera alertas.",
    "Redes sociales sin verificación: nunca se distribuyen.",
    "Fuentes macro / contexto: solo se incluyen en panorama semanal o informe mensual.",
  ],
  horaRadarDiario: "06:00",
  diaPanoramaSemanal: "lunes",
  horaPanoramaSemanal: "07:00",
  diaInformeMensual: 1,
  horaInformeMensual: "08:00",
  aprobacionObligatoria: true,
  distribucionAutomatica: true,
  duracionAlertaHoras: 24,
  nombreProducto: "K2",
  subtituloProducto: "",
  firmaCorreo: "Equipo K2",
  pieLegal: "K2 · Inteligencia de riesgos.",
  descargo: "Análisis K2 basado en fuentes públicas verificadas.",
  ctaComercial: "¿Desea evaluar la exposición de su operación, rutas o instalaciones? Solicite una evaluación de riesgo con K2.",
};
