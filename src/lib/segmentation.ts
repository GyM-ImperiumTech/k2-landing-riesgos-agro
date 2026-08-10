import type { RecipientProfile, RiskEvent, Priority, AlertLevel, Frequency, Subscriber, Deliverable } from "@/types/k2";

const norm = (s: string) => s.toLowerCase().trim();
const overlap = (a: string[] = [], b: string[] = []) => {
  const B = new Set(b.map(norm));
  return a.some((x) => B.has(norm(x)));
};

export function priorityAllowed(p: Priority, nivel: AlertLevel): boolean {
  if (nivel === "todas") return true;
  if (nivel === "p1_p2") return p === "P1" || p === "P2";
  if (nivel === "p1_p2_p3") return p === "P1" || p === "P2" || p === "P3";
  if (nivel === "solo_p1") return p === "P1";
  if (nivel === "solo_resumenes") return false;
  return false;
}

export function frequencyAllowed(p: Priority, freqs: Frequency[]): boolean {
  if (freqs.includes("alertas") && (p === "P1" || p === "P2")) return true;
  if (freqs.includes("diario")) return true;
  if (freqs.includes("semanal")) return true;
  if (freqs.includes("mensual")) return true;
  return false;
}

export interface SegmentationResult {
  impactado: boolean;
  razon: string;
  ejes: { territorial: boolean; corredor: boolean; activo: boolean; prioridad: boolean; frecuencia: boolean };
}

export function evaluarImpacto(evento: RiskEvent, perfil: RecipientProfile): SegmentationResult {
  const territorial =
    overlap([evento.region], perfil.regiones) ||
    (!!evento.provincia && overlap([evento.provincia], perfil.provincias)) ||
    (!!evento.distrito && overlap([evento.distrito], perfil.distritos)) ||
    overlap(evento.zonas, [...perfil.regiones, ...perfil.provincias, ...perfil.distritos]);

  const corredor = overlap(evento.corredores, perfil.corredores);
  const activo = overlap(evento.zonas, perfil.activos) || overlap(evento.zonas, perfil.distritos);

  const expansion =
    (evento.alcanceNacional === true) ||
    (evento.afectacionPortuaria === true &&
      perfil.corredores.some((c) => /puerto|callao|portuari/i.test(c)));

  const exposicion = territorial || corredor || activo || expansion;
  const prioridadOk = priorityAllowed(evento.prioridad, perfil.nivelAlerta);
  const frecuenciaOk = frequencyAllowed(evento.prioridad, perfil.frecuencias);

  const impactado = exposicion && prioridadOk && frecuenciaOk;

  let razon = "";
  if (impactado) {
    const motivos: string[] = [];
    if (territorial) motivos.push("coincidencia territorial");
    if (corredor) motivos.push("ruta/corredor crítico");
    if (activo) motivos.push("activo o zona de influencia");
    if (expansion && !territorial && !corredor && !activo) motivos.push("alcance nacional/portuario");
    razon = `Impactado por ${motivos.join(" + ")}.`;
  } else if (!exposicion) {
    razon = "Sin exposición territorial, de corredor ni de activos relevantes.";
  } else if (!prioridadOk) {
    razon = `Nivel del evento fuera del nivel de alerta permitido por el contacto.`;
  } else if (!frecuenciaOk) {
    razon = "Frecuencia del contacto no compatible con esta prioridad.";
  }

  return { impactado, razon, ejes: { territorial, corredor, activo, prioridad: prioridadOk, frecuencia: frecuenciaOk } };
}

export function recomendacionParaPerfil(evento: RiskEvent, perfil: RecipientProfile): string {
  const s = evento.impactosSectoriales.find((i) => i.sector === perfil.sectorPrincipal);
  return s?.recomendacion ?? evento.impactosSectoriales[0]?.recomendacion ?? evento.impactoTransversal;
}

export function impactoParaPerfil(evento: RiskEvent, perfil: RecipientProfile): string {
  const s = evento.impactosSectoriales.find((i) => i.sector === perfil.sectorPrincipal);
  return s?.impacto ?? evento.impactoTransversal;
}

// Cálculo de audiencia automática para un entregable.
export interface AudienceMatch {
  contacto: Subscriber;
  motivos: string[];
}

export interface AudienceCalc {
  incluidos: AudienceMatch[];
  excluidos: { contacto: Subscriber; motivo: string }[];
  empresas: Set<string>;
  sectores: Set<string>;
  regiones: Set<string>;
  corredores: Set<string>;
}

function evaluarSuscriptor(sub: Subscriber, eventos: RiskEvent[]): { incluido: boolean; motivos: string[]; motivoExcl?: string } {
  if (sub.estadoSuscripcion === "baja") return { incluido: false, motivos: [], motivoExcl: "Contacto dado de baja." };
  if (!sub.consentimiento) return { incluido: false, motivos: [], motivoExcl: "Sin consentimiento activo." };
  if (sub.estadoSuscripcion === "pausado" || !sub.activo) return { incluido: false, motivos: [], motivoExcl: "Suscripción pausada." };

  const motivos: string[] = [];
  // Territorio
  if (eventos.some(e => e.region === sub.region)) motivos.push(`Opera en ${sub.region}`);
  if (sub.corredor && eventos.some(e => e.corredores.includes(sub.corredor!))) motivos.push(`Corredor ${sub.corredor} afectado`);
  // Sector
  if (eventos.some(e => e.sectoresExpuestos.includes(sub.sector))) motivos.push(`Sector ${sub.sector} expuesto`);
  // Frecuencia
  if (sub.frecuencia) motivos.push(`Frecuencia ${sub.frecuencia}`);

  // Nivel de alerta del contacto: si el reporte contiene al menos un evento permitido
  const nivel = sub.nivelAlerta ?? "p1_p2";
  const algunoPermitido = eventos.some(e => priorityAllowed(e.prioridad, nivel));
  if (!algunoPermitido) return { incluido: false, motivos: [], motivoExcl: "Solo recibe niveles no incluidos en este reporte." };

  if (motivos.length === 0) return { incluido: false, motivos: [], motivoExcl: "No opera en zona ni corredor afectado." };
  return { incluido: true, motivos };
}

export function calcularAudiencia(deliverable: Deliverable, subscribers: Subscriber[], events: RiskEvent[]): AudienceCalc {
  const eventoIds = deliverable.bloques.filter(b => b.tipo === "evento" && b.eventoId).map(b => b.eventoId!) ;
  const eventosDelReporte = events.filter(e => eventoIds.includes(e.id));
  const excludeIds = new Set((deliverable.exclusionesPuntuales ?? []).map(x => x.contactoId));

  const incluidos: AudienceMatch[] = [];
  const excluidos: { contacto: Subscriber; motivo: string }[] = [];
  const empresas = new Set<string>();
  const sectores = new Set<string>();
  const regiones = new Set<string>();
  const corredores = new Set<string>();

  for (const sub of subscribers) {
    if (excludeIds.has(sub.id)) {
      const ex = deliverable.exclusionesPuntuales!.find(x => x.contactoId === sub.id);
      excluidos.push({ contacto: sub, motivo: `Excluido por administrador: ${ex?.motivo}` });
      continue;
    }
    const r = evaluarSuscriptor(sub, eventosDelReporte);
    if (r.incluido) {
      incluidos.push({ contacto: sub, motivos: r.motivos });
      empresas.add(sub.empresa);
      sectores.add(sub.sector);
      regiones.add(sub.region);
      if (sub.corredor) corredores.add(sub.corredor);
    } else if (r.motivoExcl) {
      excluidos.push({ contacto: sub, motivo: r.motivoExcl });
    }
  }
  return { incluidos, excluidos, empresas, sectores, regiones, corredores };
}
