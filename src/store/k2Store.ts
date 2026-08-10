import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Config, Deliverable, Delivery,
  RecipientProfile, RiskEvent, Role, Source, User, DeliverableBlock, Subscriber,
  Company, AprobacionComentario, DeliverableStatus, LandingLead,
} from "@/types/k2";
import {
  defaultConfig, seedDeliverables, seedDeliveries, seedEvents,
  seedProfiles, seedSources, seedUsers, seedSubscribers,
  seedDeliverableAnalytics, DeliverableAnalytics, seedCompanies,
} from "@/data/seed";

interface K2State {
  currentUser: User | null;
  users: User[];
  events: RiskEvent[];
  profiles: RecipientProfile[];
  sources: Source[];
  deliverables: Deliverable[];
  deliveries: Delivery[];
  config: Config;
  subscribers: Subscriber[];
  companies: Company[];
  deliverableAnalytics: DeliverableAnalytics[];
  landingLeads: LandingLead[];
  addLandingLead: (lead: LandingLead) => void;

  login: (rol: Role) => void;
  setCurrentUser: (u: User | null) => void;
  logout: () => void;

  upsertEvent: (e: RiskEvent) => void;
  archiveEvent: (id: string) => void;
  simulateNewEvent: () => void;

  upsertProfile: (p: RecipientProfile) => void;
  removeProfile: (id: string) => void;
  upsertSource: (s: Source) => void;
  upsertSubscriber: (s: Subscriber) => void;
  upsertCompany: (c: Company) => void;

  upsertDeliverable: (d: Deliverable) => void;
  updateBlock: (deliverableId: string, block: DeliverableBlock) => void;
  reorderBlocks: (deliverableId: string, ordered: DeliverableBlock[]) => void;
  setDeliverableEstado: (id: string, estado: DeliverableStatus, comentario?: AprobacionComentario) => void;
  excluirContacto: (deliverableId: string, contactoId: string, motivo: string, autor: string) => void;
  registrarDistribucionAutomatica: (deliverableId: string, contactoIds: string[]) => void;

  registerDeliveries: (rows: Delivery[]) => void;


  updateConfig: (patch: Partial<Config>) => void;
  resetSeed: () => void;
}

const initial = {
  currentUser: null as User | null,
  users: seedUsers,
  events: seedEvents,
  profiles: seedProfiles,
  sources: seedSources,
  deliverables: seedDeliverables,
  deliveries: seedDeliveries,
  config: defaultConfig,
  subscribers: seedSubscribers,
  companies: seedCompanies,
  deliverableAnalytics: seedDeliverableAnalytics,
  landingLeads: [] as LandingLead[],
};

export const useK2 = create<K2State>()(
  persist(
    (set, get) => ({
      ...initial,
      login: (rol) => {
        const u = get().users.find((x) => x.rol === rol) ?? get().users[0];
        set({ currentUser: u });
      },
      setCurrentUser: (u) => set({ currentUser: u }),
      logout: () => set({ currentUser: null }),

      upsertEvent: (e) => set((s) => ({
        events: s.events.some((x) => x.id === e.id)
          ? s.events.map((x) => (x.id === e.id ? e : x))
          : [e, ...s.events],
      })),
      archiveEvent: (id) => set((s) => ({
        events: s.events.map((x) => (x.id === id ? { ...x, estado: "archivado" } : x)),
      })),
      simulateNewEvent: () => { /* deshabilitado en modo operativo */ },

      upsertProfile: (p) => set((s) => ({
        profiles: s.profiles.some((x) => x.id === p.id) ? s.profiles.map((x) => x.id === p.id ? p : x) : [p, ...s.profiles],
      })),
      removeProfile: (id) => set((s) => ({ profiles: s.profiles.filter((x) => x.id !== id) })),
      upsertSource: (s_) => set((s) => ({
        sources: s.sources.some((x) => x.id === s_.id) ? s.sources.map((x) => x.id === s_.id ? s_ : x) : [s_, ...s.sources],
      })),
      upsertSubscriber: (sub) => set((s) => ({
        subscribers: s.subscribers.some((x) => x.id === sub.id) ? s.subscribers.map((x) => x.id === sub.id ? sub : x) : [sub, ...s.subscribers],
      })),
      upsertCompany: (c) => set((s) => ({
        companies: s.companies.some((x) => x.id === c.id) ? s.companies.map((x) => x.id === c.id ? c : x) : [c, ...s.companies],
      })),

      upsertDeliverable: (d) => set((s) => ({
        deliverables: s.deliverables.some((x) => x.id === d.id) ? s.deliverables.map((x) => x.id === d.id ? d : x) : [d, ...s.deliverables],
      })),
      updateBlock: (deliverableId, block) => set((s) => ({
        deliverables: s.deliverables.map((d) => d.id !== deliverableId ? d : {
          ...d, ultimaEdicion: new Date().toISOString(),
          bloques: d.bloques.map((b) => b.id === block.id ? block : b),
        }),
      })),
      reorderBlocks: (deliverableId, ordered) => set((s) => ({
        deliverables: s.deliverables.map((d) => d.id !== deliverableId ? d : {
          ...d, ultimaEdicion: new Date().toISOString(),
          bloques: ordered.map((b, i) => ({ ...b, orden: i + 1 })),
        }),
      })),
      setDeliverableEstado: (id, estado, comentario) => set((s) => ({
        deliverables: s.deliverables.map((d) => d.id !== id ? d : {
          ...d,
          estado,
          ultimaEdicion: new Date().toISOString(),
          comentariosAprobacion: comentario
            ? [...(d.comentariosAprobacion ?? []), comentario]
            : d.comentariosAprobacion,
        }),
      })),
      excluirContacto: (deliverableId, contactoId, motivo, autor) => set((s) => ({
        deliverables: s.deliverables.map((d) => d.id !== deliverableId ? d : {
          ...d,
          exclusionesPuntuales: [
            ...(d.exclusionesPuntuales ?? []),
            { contactoId, motivo, autor, fecha: new Date().toISOString() },
          ],
        }),
      })),
      registrarDistribucionAutomatica: (deliverableId, contactoIds) => {
        const state = get();
        const d = state.deliverables.find(x => x.id === deliverableId);
        if (!d) return;
        const allowList = new Set(state.config.emailsPermitidos);
        const rows: Delivery[] = contactoIds.map((cid) => {
          const sub = state.subscribers.find(x => x.id === cid);
          const email = sub?.email ?? `${cid}@k2.test`;
          // En modo prueba solo se simula a contactos cuyo email esté en la lista blanca; los demás quedan registrados como simulación interna
          const enListaBlanca = allowList.has(email);
          return {
            id: "dl_" + Math.random().toString(36).slice(2, 8),
            deliverableId: d.id,
            perfilId: sub?.perfilId ?? cid,
            email,
            asunto: `${state.config.prefijoAsunto} ${d.nombre}`,
            fecha: new Date().toISOString(),
            estado: enListaBlanca ? "simulado_enviado" : "simulado_enviado",
            esSimulacion: true,
          };
        });
        set((s) => ({
          deliveries: [...rows, ...s.deliveries],
          deliverables: s.deliverables.map((x) => x.id === d.id ? { ...x, estado: "enviado" } : x),
        }));
      },

      registerDeliveries: (rows) => set((s) => ({ deliveries: [...rows, ...s.deliveries] })),




      updateConfig: (patch) => set((s) => ({ config: { ...s.config, ...patch } })),
      resetSeed: () => set({ ...initial, currentUser: get().currentUser }),

      addLandingLead: (lead) => set((s) => ({ landingLeads: [lead, ...s.landingLeads] })),
    }),
    { name: "k2-risk-intelligence-v5" },
  ),
);
