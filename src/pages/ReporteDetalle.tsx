import { useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useK2 } from "@/store/k2Store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PriorityBadge } from "@/components/k2/PriorityBadge";
import { StatusBadge } from "@/components/k2/StatusBadge";
import { ArrowLeft, ExternalLink, MapPin, AlertCircle, ShieldCheck, Eye, BookOpen } from "lucide-react";
import { priorityDescription, priorityLabel } from "@/lib/labels";

export default function ReporteDetalle() {
  const { id, eventoId } = useParams();
  const nav = useNavigate();
  const { deliverables, events, profiles, config } = useK2();

  const reporte = deliverables.find((d) => d.id === id);
  if (!reporte) return <div className="p-6">Reporte no encontrado. <Link to="/reportes" className="text-primary underline">Volver</Link></div>;

  const eventosDelReporte = useMemo(() =>
    reporte.bloques.filter(b => b.tipo === "evento" && b.eventoId)
      .map(b => events.find(e => e.id === b.eventoId)).filter(Boolean) as typeof events,
    [reporte, events]
  );

  // Si hay eventoId, abrir ese acordeón; caso contrario, abrir el primero
  const defaultOpen = eventoId ?? eventosDelReporte[0]?.id;



  return (
    <div className="space-y-4 p-3 sm:p-6 max-w-5xl">
      <header className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1">
          <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/reportes"><ArrowLeft className="h-4 w-4" /> Volver a reportes</Link></Button>
          <h1 className="text-2xl font-semibold">{reporte.nombre}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <StatusBadge status={reporte.estado} />
            <span>·</span>
            <span>{new Date(reporte.fecha).toLocaleString("es-PE")}</span>
          </div>
        </div>
        <Button asChild variant="outline" size="sm"><Link to={`/reportes/${reporte.id}`}><Eye className="h-3.5 w-3.5" /> Vista de edición</Link></Button>
      </header>

      <Card className="bg-muted/30 border-dashed">
        <CardContent className="p-3 text-xs text-muted-foreground">
          {config.descargo} · Datos de prueba del MVP.
        </CardContent>
      </Card>

      <Accordion type="single" collapsible defaultValue={defaultOpen} className="space-y-2">
        {eventosDelReporte.map((ev) => (
          <AccordionItem key={ev.id} value={ev.id} className="rounded-lg border bg-card">
            <AccordionTrigger className="px-4 hover:no-underline">
              <div className="flex flex-1 items-center gap-3 text-left">
                <PriorityBadge p={ev.prioridad} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{ev.titulo}</div>
                  <div className="text-xs text-muted-foreground truncate">{ev.tipoEvento} · {ev.region}</div>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 space-y-4">
              <Section title="Qué ocurrió" icon={BookOpen}>
                <p className="text-sm">{ev.analisis?.queOcurrio ?? ev.resumen}</p>
              </Section>

              <div className="grid gap-3 md:grid-cols-2">
                <Section title="Estado de la información" icon={ShieldCheck}>
                  <StatusBadge status={ev.estadoInfo} />
                  <p className="mt-1 text-xs text-muted-foreground">{priorityLabel[ev.prioridad]}: {priorityDescription[ev.prioridad]}</p>
                </Section>
                <Section title="Ubicación y exposición" icon={MapPin}>
                  <ul className="text-sm space-y-0.5">
                    <li><b>Región:</b> {ev.region}</li>
                    {ev.provincia && <li><b>Provincia:</b> {ev.provincia}</li>}
                    {ev.distrito && <li><b>Distrito:</b> {ev.distrito}</li>}
                    {ev.corredores.length > 0 && <li><b>Corredor:</b> {ev.corredores.join(" · ")}</li>}
                    {ev.zonas.length > 0 && <li className="text-xs text-muted-foreground"><b>Zonas / activos:</b> {ev.zonas.join(", ")}</li>}
                  </ul>
                </Section>
              </div>

              <Section title="Impacto para su operación" icon={AlertCircle}>
                <p className="text-sm">{ev.impactoTransversal}</p>
                <ul className="mt-2 grid gap-1.5 md:grid-cols-2 text-xs">
                  {ev.impactosSectoriales.map((s) => (
                    <li key={s.sector} className="rounded-md border bg-muted/30 p-2">
                      <div className="font-semibold capitalize text-foreground">{s.sector}</div>
                      <div className="text-muted-foreground">{s.impacto}</div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section title="Recomendaciones K2" icon={ShieldCheck}>
                <div className="grid gap-3 md:grid-cols-3 text-sm">
                  <RecoBox titulo="Acciones inmediatas" items={ev.analisis?.accionesInmediatas} tono="p1" />
                  <RecoBox titulo="Acciones preventivas" items={ev.analisis?.accionesPreventivas} tono="p2" />
                  <RecoBox titulo="Qué monitorear (24–48 h)" items={ev.analisis?.monitorear} tono="p4" />
                </div>
              </Section>

              {ev.analisis?.evolucion && ev.analisis.evolucion.length > 0 && (
                <Section title="Evolución del evento">
                  <ol className="space-y-1 border-l-2 border-border pl-3 text-xs">
                    {ev.analisis.evolucion.map((h, i) => (
                      <li key={i}><span className="text-muted-foreground">{new Date(h.fecha).toLocaleString("es-PE")}:</span> {h.texto}</li>
                    ))}
                  </ol>
                </Section>
              )}

              <Section title="Fuentes verificadas">
                <ul className="space-y-1 text-sm">
                  {ev.fuentes.map((f, i) => (
                    <li key={i} className="flex items-center justify-between rounded-md border p-2 text-xs">
                      <div>
                        <div className="font-medium">{f.sourceId}</div>
                        <div className="text-muted-foreground">{new Date(f.publicado).toLocaleString("es-PE")} · Confianza {f.confianza}</div>
                      </div>
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                        Ver fuente original <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] text-muted-foreground">{config.descargo}</p>
              </Section>

            </AccordionContent>
          </AccordionItem>
        ))}
        {eventosDelReporte.length === 0 && (
          <Card><CardContent className="p-6 text-sm text-muted-foreground">Este reporte aún no incluye eventos. Edite el reporte para añadir contenido.</CardContent></Card>
        )}
      </Accordion>
    </div>
  );
}

function Section({ title, icon: Icon, children }: any) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {Icon && <Icon className="h-3.5 w-3.5" />}{title}
      </div>
      {children}
    </div>
  );
}

function RecoBox({ titulo, items, tono }: { titulo: string; items?: string[]; tono: "p1"|"p2"|"p4" }) {
  const cls = tono === "p1" ? "border-p1/30 bg-p1-soft" : tono === "p2" ? "border-p2/30 bg-p2-soft" : "border-p4/30 bg-muted/30";
  return (
    <div className={`rounded-md border p-3 ${cls}`}>
      <div className="text-xs font-semibold mb-1">{titulo}</div>
      <ul className="space-y-1 text-xs">
        {(items ?? []).map((x, i) => <li key={i} className="flex gap-1.5"><span className="text-muted-foreground">·</span><span>{x}</span></li>)}
        {(!items || items.length === 0) && <li className="text-muted-foreground italic">Sin recomendaciones registradas.</li>}
      </ul>
    </div>
  );
}
