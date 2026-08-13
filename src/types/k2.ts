export type Role = "admin" | "gerencia" | "suscriptor";
export type Priority = "P1" | "P2" | "P3" | "P4";
export type Sector = "mineria" | "agroindustria" | "logistica" | "salud" | "industria" | "retail";
export type EventStatus = "detectado" | "clasificado" | "listo" | "enviado" | "archivado";
export type ProcesoEstado = "procesado_automaticamente" | "incluido_en_entrega" | "descartado_baja_relevancia" | "requiere_revision_excepcional" | "archivado";
export type InfoStatus = "confirmado" | "en_desarrollo" | "actualizacion_pendiente" | "resuelto";
export type Frequency = "alertas" | "diario" | "semanal" | "mensual";
export type AlertLevel = "solo_resumenes" | "p1_p2" | "todas" | "solo_p1" | "p1_p2_p3";
export type ProfileStatus = "activo" | "pausado" | "archivado";
export type SourceType = "oficial" | "especializada" | "contraste" | "contexto";
export type SourceMethod = "API" | "RSS" | "HTML" | "manual" | "archivo";
export type SourceConfidence = "A" | "B" | "C";
export type SourceStatus = "activa" | "en_prueba" | "pausada" | "descartada";
export type DeliverableType = "alerta" | "radar" | "semanal" | "mensual";
export type DeliverableStatus =
  | "borrador" | "en_edicion" | "en_revision" | "cambios_solicitados"
  | "aprobado" | "listo" | "programado" | "enviado" | "archivado";

export interface User { id: string; nombre: string; email: string; rol: Role; }

export interface SectorImpact {
  sector: Sector;
  impacto: string;
  recomendacion: string;
}

export interface EventSourceRef { sourceId: string; url: string; publicado: string; confianza: SourceConfidence; }

export interface EventVisual {
  url?: string;
  pie?: string;
  credito?: string;
  fuenteInfo?: string;
  licencia?: string;
  enlace?: string;
  referencial?: boolean;
}

export interface AnalisisAmpliado {
  queOcurrio?: string;
  accionesInmediatas?: string[];
  accionesPreventivas?: string[];
  monitorear?: string[];
  evolucion?: { fecha: string; texto: string }[];
}

export interface RiskEvent {
  id: string;
  titulo: string;
  resumen: string;
  prioridad: Priority;
  tipoEvento: string;
  estado: EventStatus;
  estadoInfo: InfoStatus;
  fechaEvento: string;
  fechaDeteccion: string;
  region: string;
  provincia?: string;
  distrito?: string;
  corredores: string[];
  zonas: string[];
  coordenadas?: { lat: number; lng: number };
  fuentes: EventSourceRef[];
  sectoresExpuestos: Sector[];
  impactoTransversal: string;
  impactosSectoriales: SectorImpact[];
  alcanceNacional?: boolean;
  afectacionPortuaria?: boolean;
  historial: { fecha: string; autor: string; cambio: string }[];
  esDemo: boolean;
  estadoProceso?: ProcesoEstado;
  motivoProceso?: string;
  origenAutomatico?: boolean;
  analisis?: AnalisisAmpliado;
  visual?: EventVisual;
}

export interface RecipientProfile {
  id: string;
  nombre: string;
  empresa: string;
  email: string;
  sectorPrincipal: Sector;
  subsector: string;
  activos: string[];
  regiones: string[];
  provincias: string[];
  distritos: string[];
  corredores: string[];
  frecuencias: Frequency[];
  nivelAlerta: AlertLevel;
  estado: ProfileStatus;
}

export interface Source {
  id: string;
  nombre: string;
  tipo: SourceType;
  url: string;
  metodo: SourceMethod;
  confianza: SourceConfidence;
  frecuenciaMin: number;
  categorias: string[];
  cobertura: string[];
  sectores: Sector[];
  keywords: string[];
  reglaActivacion: Priority[];
  estado: SourceStatus;
  ultimaLectura: string;
  eventosHoy: number;
}

export interface DeliverableBlock {
  id: string;
  tipo: "resumen" | "evento" | "mapa" | "acciones" | "fuentes" | "metodologia" | "cta" | "texto" | "hallazgos" | "tendencias" | "checklist" | "escenarios" | "mensaje_ejecutivo" | "portada";
  titulo: string;
  contenido: string;
  visible: boolean;
  eventoId?: string;
  orden: number;
}

export interface AprobacionComentario {
  fecha: string;
  autor: string;
  rol: Role;
  texto: string;
  tipo: "comentario" | "cambio_solicitado" | "aprobacion" | "rechazo";
}

export interface Deliverable {
  id: string;
  nombre: string;
  tipo: DeliverableType;
  periodo: string;
  estado: DeliverableStatus;
  fecha: string;
  destinatarios: string[];
  bloques: DeliverableBlock[];
  ultimaEdicion: string;
  perfilVista?: string;
  analista?: string;
  comentariosAprobacion?: AprobacionComentario[];
  exclusionesPuntuales?: { contactoId: string; motivo: string; autor: string; fecha: string }[];
  programadoPara?: string;
}

export interface Delivery {
  id: string;
  deliverableId: string;
  perfilId: string;
  email: string;
  asunto: string;
  fecha: string;
  estado: "simulado_enviado" | "simulado_abierto" | "simulado_click" | "fallido";
  aperturaSimulada?: string;
  clickSimulado?: string;
  esSimulacion: true;
}


export interface Company {
  id: string;
  razonSocial: string;
  nombreComercial: string;
  sector: Sector;
  subsector: string;
  tipoOperacion: string;
  regiones: string[];
  provincias: string[];
  distritos: string[];
  corredores: string[];
  activos: { tipo: "fundo" | "planta" | "almacen" | "campamento" | "clinica" | "oficina" | "centro_logistico"; nombre: string }[];
  responsableComercial: string;
  contactosAsociados: number;
  estado: "activa" | "pausada" | "baja";
  notas?: string;
}

export interface Subscriber {
  id: string;
  nombre: string;
  apellido?: string;
  cargo: string;
  area?: string;
  empresa: string;
  empresaId?: string;
  email: string;
  celular?: string;
  sector: Sector;
  region: string;
  corredor?: string;
  perfilId?: string;
  nivelJerarquico?: "gerencia" | "jefatura" | "coordinacion" | "operativo";
  fechaAlta: string;
  fuenteRegistro?: "prueba" | "landing" | "manual" | "crm";
  activo: boolean;
  estadoSuscripcion?: "activo" | "pausado" | "baja" | "pendiente";
  consentimiento?: boolean;
  // Preferencias
  frecuencia?: Frequency;
  nivelAlerta?: AlertLevel;
  sectoresInteres?: Sector[];
  regionesInteres?: string[];
  canal?: "email" | "whatsapp";
  alertasCriticas?: boolean;
  notas?: string;
}


export type LandingSectorKey = "mineria" | "agroindustria" | "lima";

// Prospección minera — reporte personalizado por empresa/zona (enlace enviado manualmente por correo)
export type ZonaMinera = "norte" | "centro" | "sur";

export interface ProspectoMinero {
  id: string;
  empresa: string;
  zona: ZonaMinera;
  region: string;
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

export interface LandingLead {
  id: string;
  sector: LandingSectorKey;
  nombre: string;
  cargo: string;
  empresa: string;
  email: string;
  telefono?: string;
  consentimiento: boolean;
  fecha: string;
  esSimulacion: true;
}

export interface Config {
  modoPruebaActivo: boolean;
  envioRealPermitido: boolean;
  emailsPermitidos: string[];
  prefijoAsunto: string;
  tokensMarca: { primario: string; acento: string; sidebar: string };
  reglasFiabilidad: string[];
  // Operación
  horaRadarDiario: string;
  diaPanoramaSemanal: string;
  horaPanoramaSemanal: string;
  diaInformeMensual: number;
  horaInformeMensual: string;
  aprobacionObligatoria: boolean;
  distribucionAutomatica: boolean;
  duracionAlertaHoras: number;
  // Marca
  nombreProducto: string;
  subtituloProducto: string;
  firmaCorreo: string;
  pieLegal: string;
  descargo: string;
  ctaComercial: string;
}
