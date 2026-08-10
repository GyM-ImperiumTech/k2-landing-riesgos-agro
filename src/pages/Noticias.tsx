import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PriorityBadge } from "@/components/k2/PriorityBadge";
import { StatusBadge } from "@/components/k2/StatusBadge";
import type { Priority, DeliverableType } from "@/types/k2";
import { RefreshCw, ExternalLink, FileText, Eye, ClipboardCheck, Info } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { priorityLabel, tipoEntregaLabel, estadoReporteLabel } from "@/lib/labels";
import { MIN_SUSCRIPTORES_ENTREGABLES, SECTORES_K2 } from "@/lib/constants";

type EventRow = {
  id: string;
  titulo: string;
  resumen: string | null;
  prioridad: Priority;
  tipo_evento: string | null;
  region: string | null;
  corredores: string[] | null;
  zonas: string[] | null;
  sectores_expuestos: string[] | null;
  impacto_transversal: string | null;
  fuentes: Array<{ url?: string; publicado?: string | null }> | null;
  fecha_evento: string;
  estado: string;
  analisis: {
    confirmado?: boolean;
    horizonte_dias?: number | null;
    vinculo_sectorial?: string;
    motivo_clasificacion?: string;
    que_ocurrio?: string;
    acciones_inmediatas?: string[];
    acciones_preventivas?: string[];
    monitorear?: string[];
  } | null;
};

type DeliverableRow = {
  id: string;
  nombre: string;
  tipo: DeliverableType;
  estado: string;
  fecha_evento_inicio: string | null;
  ultima_edicion: string | null;
};

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function safeHost(url: string) {
  try { return new URL(url).host.replace(/^www\./, ""); }
  catch { return url; }
}

export default function Noticias() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "entregables" ? "entregables" : "individuales";
  const setTab = (t: string) => setParams({ tab: t }, { replace: true });

  return (
    <div className="space-y-4 p-3 sm:p-6">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Noticias</h1>
          <p className="text-sm text-muted-foreground">
            {tab === "individuales"
              ? "Inteligencia de seguridad · Minería, Agroindustria y Lima Metropolitana"
              : "Biblioteca de alertas, radares e informes K2"}
          </p>
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="individuales">Individuales</TabsTrigger>
          <TabsTrigger value="entregables">Entregables</TabsTrigger>
        </TabsList>
        <TabsContent value="individuales" className="space-y-4 mt-4">
          <IndividualesTab />
        </TabsContent>
        <TabsContent value="entregables" className="space-y-4 mt-4">
          <EntregablesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function IndividualesTab() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [prioridad, setPrioridad] = useState<string>("todas");
  const [region, setRegion] = useState<string>("todas");
  const [sector, setSector] = useState<string>("todos");
  const [openId, setOpenId] = useState<string | null>(null);


  const load = async () => {
    setLoading(true);
    const since = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
    const { data, error } = await supabase
      .from("events")
      .select("id, titulo, resumen, prioridad, tipo_evento, region, corredores, zonas, sectores_expuestos, impacto_transversal, fuentes, fecha_evento, estado, analisis")
      .neq("estado", "archivado")
      .gte("fecha_evento", since)
      .order("fecha_evento", { ascending: false })
      .limit(500);
    if (error) toast({ title: "No se pudieron cargar las noticias", description: error.message, variant: "destructive" });
    setEvents((data ?? []) as EventRow[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const regiones = useMemo(() => Array.from(new Set(events.map((e) => e.region).filter(Boolean))) as string[], [events]);

  const filtered = useMemo(() => events.filter((e) => {
    const texto = `${e.titulo} ${e.resumen ?? ""} ${e.region ?? ""} ${(e.corredores ?? []).join(" ")} ${e.tipo_evento ?? ""}`.toLowerCase();
    if (q && !texto.includes(q.toLowerCase())) return false;
    if (prioridad !== "todas" && e.prioridad !== prioridad) return false;
    if (region !== "todas" && e.region !== region) return false;
    if (sector !== "todos") {
      const def = SECTORES_K2.find(s => s.key === sector);
      const sectoresEv = (e.sectores_expuestos ?? []).map(s => s.toLowerCase());
      const vinculo = (e.analisis?.vinculo_sectorial ?? "").toLowerCase();
      const hay = def?.match.some(m => sectoresEv.some(s => s.includes(m)) || vinculo.includes(m));
      if (!hay) return false;
    }
    return true;
  }), [events, q, prioridad, region, sector]);

  const open = events.find((e) => e.id === openId) ?? null;

  return (
    <>
      <Card>
        <CardContent className="grid gap-2 p-3 md:grid-cols-5">
          <Input placeholder="Buscar noticia, región, palabra clave..." value={q} onChange={(e) => setQ(e.target.value)} className="md:col-span-2" />
          <Select value={prioridad} onValueChange={setPrioridad}>
            <SelectTrigger><SelectValue placeholder="Nivel de riesgo" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todos los niveles de riesgo</SelectItem>
              {(["P1","P2","P3","P4"] as const).map(p => <SelectItem key={p} value={p}>{priorityLabel[p]}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sector} onValueChange={setSector}>
            <SelectTrigger><SelectValue placeholder="Sector afectado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los sectores</SelectItem>
              {SECTORES_K2.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger><SelectValue placeholder="Zona / Departamento" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todos los departamentos</SelectItem>
              {regiones.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refrescar
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-32">Nivel de riesgo</TableHead>
              <TableHead className="w-40">Fecha de la noticia</TableHead>
              <TableHead>Titular</TableHead>
              <TableHead>Región / Zona</TableHead>
              <TableHead>Fuente directa</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">Cargando noticias…</TableCell></TableRow>
            )}
            {!loading && filtered.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                Aún no se han detectado noticias. El scrapeo automático corre cada 2 horas.
              </TableCell></TableRow>
            )}
            {filtered.map((e) => {
              const fuentes = (e.fuentes ?? []).filter(f => f?.url);
              return (
                <TableRow key={e.id} className="cursor-pointer" onClick={() => setOpenId(e.id)}>
                  <TableCell><PriorityBadge p={e.prioridad} /></TableCell>
                  <TableCell className="text-sm whitespace-nowrap">{fmtDate(e.fecha_evento)}</TableCell>
                  <TableCell className="font-medium max-w-md">
                    {e.titulo}
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {e.tipo_evento && <span className="text-[11px] text-muted-foreground">{e.tipo_evento}</span>}
                      {e.analisis?.confirmado === true && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success border border-success/30">Confirmado ✓</span>
                      )}
                      {e.analisis?.confirmado === false && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-warning/10 text-warning border border-warning/30">Proyección</span>
                      )}
                      {typeof e.analisis?.horizonte_dias === "number" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info border border-info/30">
                          Horizonte: {e.analisis.horizonte_dias === 0 ? "hoy" : `${e.analisis.horizonte_dias} d`}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {e.region ?? "—"}
                    {e.corredores && e.corredores.length > 0 ? ` · ${e.corredores[0]}` : ""}
                  </TableCell>
                  <TableCell className="text-xs">
                    {fuentes.length === 0 ? (
                      <span className="text-muted-foreground">Sin enlace</span>
                    ) : (
                      <div className="flex flex-col gap-1" onClick={(ev) => ev.stopPropagation()}>
                        {fuentes.map((f, i) => (
                          <a
                            key={i}
                            href={f.url!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                            title={f.url}
                          >
                            <ExternalLink className="h-3 w-3" />
                            {safeHost(f.url!)}
                          </a>
                        ))}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {open && <EventDrawer event={open} />}
        </SheetContent>
      </Sheet>
    </>
  );
}

function EventDrawer({ event }: { event: EventRow }) {
  const fuentes = (event.fuentes ?? []).filter(f => f?.url);
  return (
    <div className="space-y-4">
      <SheetHeader>
        <div className="flex items-center gap-2 flex-wrap">
          <PriorityBadge p={event.prioridad} />
          {event.analisis?.confirmado === true && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-success/10 text-success border border-success/30">Confirmado ✓</span>
          )}
          {event.analisis?.confirmado === false && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-warning/10 text-warning border border-warning/30">Proyección</span>
          )}
          {typeof event.analisis?.horizonte_dias === "number" && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info border border-info/30">
              Horizonte: {event.analisis.horizonte_dias === 0 ? "hoy" : `${event.analisis.horizonte_dias} d`}
            </span>
          )}
        </div>
        <SheetTitle className="text-xl">{event.titulo}</SheetTitle>
        <p className="text-xs text-muted-foreground">
          {event.tipo_evento} · {event.region ?? "—"} · {fmtDate(event.fecha_evento)}
        </p>
      </SheetHeader>

      {event.analisis?.vinculo_sectorial && (
        <section>
          <div className="k2-section-title mb-1">Vínculo sectorial K2</div>
          <p className="text-sm">{event.analisis.vinculo_sectorial}</p>
        </section>
      )}

      {event.resumen && (
        <section>
          <div className="k2-section-title mb-1">Resumen</div>
          <p className="text-sm">{event.resumen}</p>
        </section>
      )}

      {event.impacto_transversal && (
        <section>
          <div className="k2-section-title mb-1">Impacto transversal</div>
          <p className="text-sm">{event.impacto_transversal}</p>
        </section>
      )}

      <section>
        <div className="k2-section-title mb-2">Fuentes directas</div>
        {fuentes.length === 0 ? (
          <p className="text-xs text-muted-foreground">Sin enlaces registrados.</p>
        ) : (
          <ul className="space-y-1.5">
            {fuentes.map((f, i) => (
              <li key={i} className="text-xs">
                <a href={f.url!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline break-all">
                  <ExternalLink className="h-3 w-3 shrink-0" />
                  {f.url}
                </a>
                {f.publicado && <div className="text-muted-foreground pl-4">Publicado: {fmtDate(f.publicado)}</div>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function EntregablesTab() {
  const [deliverables, setDeliverables] = useState<DeliverableRow[]>([]);
  const [subCount, setSubCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ data: d }, { count }] = await Promise.all([
        supabase.from("deliverables").select("id, nombre, tipo, estado, fecha_evento_inicio, ultima_edicion").order("ultima_edicion", { ascending: false }).limit(200),
        supabase.from("subscribers").select("*", { count: "exact", head: true }).eq("activo", true),
      ]);
      setDeliverables((d ?? []) as DeliverableRow[]);
      setSubCount(count ?? 0);
      setLoading(false);
    })();
  }, []);

  const habilitado = subCount >= MIN_SUSCRIPTORES_ENTREGABLES;

  return (
    <>
      {!habilitado && (
        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="p-4 flex items-start gap-3">
            <Info className="h-4 w-4 text-warning mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold text-warning">Entregables aún no activos</div>
              <p className="text-muted-foreground">
                Los entregables se activarán cuando la audiencia alcance el mínimo operativo
                ({subCount}/{MIN_SUSCRIPTORES_ENTREGABLES} suscriptores activos). Mientras tanto se sigue capturando y clasificando noticias.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Última edición</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">Cargando…</TableCell></TableRow>}
            {!loading && deliverables.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">
                Sin entregables generados todavía.
              </TableCell></TableRow>
            )}
            {deliverables.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.nombre}</TableCell>
                <TableCell className="text-sm">{tipoEntregaLabel[d.tipo] ?? d.tipo}</TableCell>
                <TableCell><StatusBadge status={d.estado as any} /></TableCell>
                <TableCell className="text-xs text-muted-foreground">{fmtDate(d.ultima_edicion)}</TableCell>
                <TableCell className="text-right space-x-1">
                  <Button asChild size="sm" variant="outline"><Link to={`/reportes/${d.id}/analisis`}><Eye className="h-3.5 w-3.5" /> Ver</Link></Button>
                  <Button asChild size="sm" variant="outline"><Link to={`/reportes/${d.id}`}><FileText className="h-3.5 w-3.5" /> Editar</Link></Button>
                  <Button asChild size="sm" disabled={!habilitado}><Link to={`/aprobaciones/${d.id}`}><ClipboardCheck className="h-3.5 w-3.5" /> Aprobación</Link></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <p className="text-[11px] text-muted-foreground">Los entregables muestran un análisis propio de K2. La fuente original siempre se enlaza por separado; no se reproducen artículos externos completos.</p>
    </>
  );
}
