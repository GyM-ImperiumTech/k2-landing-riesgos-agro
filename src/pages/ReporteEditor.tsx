import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useK2 } from "@/store/k2Store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, ArrowDown, ArrowUp, Smartphone, Monitor, Mail, FileText, Save, Send } from "lucide-react";
import { PriorityBadge } from "@/components/k2/PriorityBadge";
import { SimpleMap } from "@/components/k2/SimpleMap";
import { evaluarImpacto, impactoParaPerfil, recomendacionParaPerfil } from "@/lib/segmentation";
import type { Deliverable, DeliverableBlock, RiskEvent, RecipientProfile } from "@/types/k2";
import { toast } from "@/hooks/use-toast";

export default function ReporteEditor() {
  const { id } = useParams();
  const deliverables = useK2((s) => s.deliverables);
  const events = useK2((s) => s.events);
  const profiles = useK2((s) => s.profiles);
  const upsert = useK2((s) => s.upsertDeliverable);

  const original = deliverables.find((d) => d.id === id);
  const [d, setD] = useState<Deliverable | null>(original ?? null);
  const [view, setView] = useState<"desktop"|"mobile"|"email"|"pdf">("desktop");
  const [profileId, setProfileId] = useState<string>(profiles[0]?.id ?? "");

  if (!d) return <div className="p-6">Entregable no encontrado. <Link to="/reportes" className="text-primary underline">Volver</Link></div>;

  const save = () => { upsert({ ...d, ultimaEdicion: new Date().toISOString() }); toast({ title: "Cambios guardados" }); };
  const move = (idx: number, dir: -1|1) => {
    const arr = [...d.bloques];
    const ni = idx + dir; if (ni < 0 || ni >= arr.length) return;
    [arr[idx], arr[ni]] = [arr[ni], arr[idx]];
    setD({ ...d, bloques: arr.map((b, i) => ({ ...b, orden: i+1 })) });
  };
  const updateBlock = (b: DeliverableBlock) => setD({ ...d, bloques: d.bloques.map((x) => x.id === b.id ? b : x) });

  const profile = profiles.find((p) => p.id === profileId) ?? null;

  return (
    <div className="flex min-h-[calc(100vh-2.5rem)] flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-card px-3 sm:px-6 py-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <Button asChild variant="ghost" size="sm"><Link to="/reportes"><ArrowLeft className="h-4 w-4" /> Volver</Link></Button>
          <div className="min-w-0 flex-1">
            <Input value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} className="h-8 w-full sm:max-w-md font-semibold" />
            <div className="mt-0.5 text-xs text-muted-foreground capitalize">{d.tipo} · {d.periodo} · {d.estado}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={profileId} onValueChange={setProfileId}>
            <SelectTrigger className="h-9 w-full sm:w-56"><SelectValue placeholder="Vista para perfil" /></SelectTrigger>
            <SelectContent>{profiles.map((p) => <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={save}><Save className="h-4 w-4" /> Guardar</Button>
          <Button asChild variant="outline" size="sm"><Link to={`/reportes/${d.id}/analisis`}>Ver análisis</Link></Button>
          <Button asChild size="sm"><Link to={`/aprobaciones/${d.id}`}><Send className="h-4 w-4" /> A aprobación</Link></Button>
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[360px_1fr] overflow-hidden">
        {/* Bloques */}
        <aside className="overflow-y-auto border-b lg:border-b-0 lg:border-r bg-muted/20 p-3 space-y-2">
          <div className="k2-section-title">Bloques del entregable</div>
          {d.bloques.map((b, i) => (
            <Card key={b.id} className="">
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">{b.tipo}</span>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => move(i, -1)}><ArrowUp className="h-3 w-3" /></Button>
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => move(i, 1)}><ArrowDown className="h-3 w-3" /></Button>
                    <Switch checked={b.visible} onCheckedChange={(v) => updateBlock({ ...b, visible: v })} />
                  </div>
                </div>
                <Input value={b.titulo} onChange={(e) => updateBlock({ ...b, titulo: e.target.value })} className="h-8" />
                {b.tipo === "evento" ? (
                  <Select value={b.eventoId ?? ""} onValueChange={(v) => updateBlock({ ...b, eventoId: v })}>
                    <SelectTrigger className="h-8"><SelectValue placeholder="Seleccionar evento" /></SelectTrigger>
                    <SelectContent>{events.filter(e => e.estado !== "archivado").map((e) => <SelectItem key={e.id} value={e.id}>{e.titulo}</SelectItem>)}</SelectContent>
                  </Select>
                ) : (
                  <Textarea value={b.contenido} rows={2} onChange={(e) => updateBlock({ ...b, contenido: e.target.value })} />
                )}
              </CardContent>
            </Card>
          ))}
        </aside>

        {/* Preview */}
        <section className="overflow-x-auto bg-muted/30 p-3 sm:p-4">
          <Tabs value={view} onValueChange={(v) => setView(v as any)}>
            <TabsList className="mb-3 flex-wrap h-auto">
              <TabsTrigger value="desktop"><Monitor className="h-3.5 w-3.5" /> Escritorio</TabsTrigger>
              <TabsTrigger value="mobile"><Smartphone className="h-3.5 w-3.5" /> Móvil</TabsTrigger>
              <TabsTrigger value="email"><Mail className="h-3.5 w-3.5" /> Email</TabsTrigger>
              <TabsTrigger value="pdf"><FileText className="h-3.5 w-3.5" /> PDF</TabsTrigger>
            </TabsList>
            <div className="flex justify-center">
              <DeliverablePreview d={d} view={view} profile={profile} events={events} />
            </div>
          </Tabs>
        </section>
      </div>
    </div>
  );
}

function DeliverablePreview({ d, view, profile, events }: { d: Deliverable; view: string; profile: RecipientProfile|null; events: RiskEvent[] }) {
  const containerCls =
    view === "mobile" ? "w-[380px]" :
    view === "email" ? "w-[640px]" :
    view === "pdf" ? "w-[800px] shadow-lg" : "w-full max-w-3xl";

  const visibles = d.bloques.filter((b) => b.visible).sort((a,b) => a.orden - b.orden);

  return (
    <article className={`${containerCls} rounded-md border bg-white p-8 text-sm text-foreground transition-all`}>
      <header className="mb-4 border-b pb-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold tracking-wider text-primary">K2</span>
          <span className="text-muted-foreground">{new Date(d.fecha).toLocaleString("es-PE")}</span>
        </div>
        {profile && <div className="mt-1 text-xs text-muted-foreground">Vista personalizada para: <strong className="text-foreground">{profile.nombre}</strong> · {profile.sectorPrincipal}</div>}
      </header>

      {visibles.map((b) => {
        if (b.tipo === "evento" && b.eventoId) {
          const ev = events.find((e) => e.id === b.eventoId);
          if (!ev) return null;
          const personalized = profile ? evaluarImpacto(ev, profile) : null;
          return (
            <section key={b.id} className="mb-5">
              <div className="mb-2 flex items-center gap-2"><PriorityBadge p={ev.prioridad} /><span className="text-xs text-muted-foreground">{ev.tipoEvento}</span></div>
              <h3 className="text-base font-semibold">{ev.titulo}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{ev.resumen}</p>
              {profile && personalized?.impactado && (
                <div className="mt-2 rounded-md border bg-muted/30 p-2 text-xs">
                  <div><strong>Impacto para su operación:</strong> {impactoParaPerfil(ev, profile)}</div>
                  <div className="mt-1"><strong>Recomendación K2:</strong> {recomendacionParaPerfil(ev, profile)}</div>
                </div>
              )}
              {profile && !personalized?.impactado && (
                <div className="mt-2 rounded-md border border-dashed bg-muted/20 p-2 text-xs text-muted-foreground">
                  Evento no impacta a este perfil — {personalized?.razon}
                </div>
              )}
              <div className="mt-2 text-[11px] text-muted-foreground">Fuentes: {ev.fuentes.map(f => f.sourceId).join(", ")}</div>
            </section>
          );
        }
        if (b.tipo === "mapa") {
          return (
            <section key={b.id} className="mb-5">
              <h4 className="mb-2 text-sm font-semibold">{b.titulo}</h4>
              <SimpleMap active={profile?.regiones ?? []} className="h-44" />
              <p className="mt-1 text-[11px] text-muted-foreground">Imagen referencial. No corresponde al incidente reportado.</p>
            </section>
          );
        }
        return (
          <section key={b.id} className="mb-5">
            <h4 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{b.titulo}</h4>
            <p className="whitespace-pre-wrap text-sm">{b.contenido || <span className="text-muted-foreground italic">Bloque sin contenido</span>}</p>
          </section>
        );
      })}

      <footer className="mt-6 border-t pt-3 text-[11px] text-muted-foreground">
        K2 · {view.toUpperCase()} · Datos de prueba · MVP interno.
      </footer>
    </article>
  );
}
