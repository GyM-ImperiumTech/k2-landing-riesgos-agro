import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useK2 } from "@/store/k2Store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/k2/StatusBadge";
import { PriorityBadge } from "@/components/k2/PriorityBadge";
import { CheckCircle2, Eye, ShieldAlert, MessageSquare, XCircle, Clock, Users, Building2, Send, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { calcularAudiencia } from "@/lib/segmentation";
import { tipoEntregaLabel } from "@/lib/labels";
import type { AprobacionComentario, DeliverableStatus } from "@/types/k2";

export default function Aprobaciones() {
  const { id } = useParams();
  const { deliverables, events, subscribers, setDeliverableEstado, registrarDistribucionAutomatica, currentUser, config } = useK2();
  const [openId, setOpenId] = useState<string | null>(id ?? null);
  const [comentario, setComentario] = useState("");

  const pendientes = useMemo(() =>
    deliverables.filter(d => ["borrador","en_edicion","en_revision","cambios_solicitados","aprobado"].includes(d.estado)),
    [deliverables]
  );
  const revisionExc = useMemo(() => events.filter(e => e.estadoProceso === "requiere_revision_excepcional"), [events]);

  const open = deliverables.find(d => d.id === openId);
  const calc = useMemo(() => open ? calcularAudiencia(open, subscribers, events) : null, [open, subscribers, events]);

  const enviarRevision = (id: string) => {
    setDeliverableEstado(id, "en_revision", {
      fecha: new Date().toISOString(), autor: currentUser?.nombre ?? "Equipo K2",
      rol: currentUser?.rol ?? "admin", texto: "Enviado a revisión.", tipo: "comentario",
    });
    toast({ title: "Reporte enviado a revisión" });
  };

  const solicitarCambios = (id: string) => {
    if (!comentario.trim()) { toast({ title: "Indique los cambios solicitados.", variant: "destructive" }); return; }
    setDeliverableEstado(id, "cambios_solicitados", {
      fecha: new Date().toISOString(), autor: currentUser?.nombre ?? "Gerencia",
      rol: currentUser?.rol ?? "gerencia", texto: comentario, tipo: "cambio_solicitado",
    });
    setComentario("");
    toast({ title: "Cambios solicitados al analista" });
  };

  const aprobar = (id: string, programar: boolean) => {
    const d = deliverables.find(x => x.id === id);
    if (!d) return;
    setDeliverableEstado(id, programar ? "programado" : "aprobado", {
      fecha: new Date().toISOString(), autor: currentUser?.nombre ?? "Gerencia",
      rol: currentUser?.rol ?? "gerencia", texto: programar ? "Aprobado y programado." : "Aprobado.", tipo: "aprobacion",
    });
    // Si distribución automática y no se programa, simular envío inmediato a contactos elegibles
    if (!programar && config.distribucionAutomatica && calc) {
      registrarDistribucionAutomatica(id, calc.incluidos.map(i => i.contacto.id));
      toast({ title: "Aprobado y distribuido (simulación)", description: `${calc.incluidos.length} contactos en simulación de envío.` });
    } else {
      toast({ title: programar ? "Aprobado y programado" : "Aprobado", description: "La distribución se ejecutará automáticamente." });
    }
    setOpenId(null);
  };

  const rechazar = (id: string) => {
    if (!comentario.trim()) { toast({ title: "Indique el motivo del rechazo.", variant: "destructive" }); return; }
    setDeliverableEstado(id, "archivado", {
      fecha: new Date().toISOString(), autor: currentUser?.nombre ?? "Gerencia",
      rol: currentUser?.rol ?? "gerencia", texto: comentario, tipo: "rechazo",
    });
    toast({ title: "Reporte rechazado" });
    setComentario(""); setOpenId(null);
  };

  const isGerencia = currentUser?.rol === "gerencia";

  return (
    <div className="space-y-4 p-3 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold">{isGerencia ? "Reportes pendientes de revisión" : "Aprobaciones"}</h1>
        <p className="text-sm text-muted-foreground">
          {isGerencia
            ? "Revise el contenido, la audiencia calculada y las recomendaciones antes de autorizar su distribución."
            : "Revisión de borradores generados automáticamente · Gerencia aprueba antes de la distribución automática"}
        </p>
      </header>


      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Bandeja de aprobaciones</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reporte</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Sector / Zonas</TableHead>
                <TableHead>Analista</TableHead>
                <TableHead className="text-right">Empresas</TableHead>
                <TableHead className="text-right">Contactos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Creado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendientes.map(d => {
                const c = calcularAudiencia(d, subscribers, events);
                const sectores = Array.from(c.sectores).join(", ");
                const regiones = Array.from(c.regiones).slice(0,3).join(", ");
                return (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium max-w-xs"><div className="truncate">{d.nombre}</div></TableCell>
                    <TableCell className="text-sm">{tipoEntregaLabel[d.tipo]}</TableCell>
                    <TableCell className="text-xs text-muted-foreground capitalize"><div>{sectores || "—"}</div><div>{regiones}</div></TableCell>
                    <TableCell className="text-xs">{d.analista ?? "—"}</TableCell>
                    <TableCell className="text-right text-sm">{c.empresas.size}</TableCell>
                    <TableCell className="text-right text-sm">{c.incluidos.length}</TableCell>
                    <TableCell><StatusBadge status={d.estado} /></TableCell>
                    <TableCell className="text-xs">{new Date(d.ultimaEdicion).toLocaleDateString("es-PE")}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button size="sm" variant="outline" onClick={() => setOpenId(d.id)}><Eye className="h-3.5 w-3.5" /> Revisar</Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {pendientes.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center text-sm text-muted-foreground py-6">Sin borradores pendientes.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-warning" /> Eventos que requieren revisión excepcional</CardTitle>
          <p className="text-xs text-muted-foreground">Detectados con conflicto de fuentes, baja confianza o reglas ambiguas. El clasificador automático los apartó del flujo regular.</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nivel</TableHead>
                <TableHead>Evento</TableHead>
                <TableHead>Región</TableHead>
                <TableHead>Motivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {revisionExc.map(e => (
                <TableRow key={e.id}>
                  <TableCell><PriorityBadge p={e.prioridad} /></TableCell>
                  <TableCell className="font-medium max-w-md">{e.titulo}</TableCell>
                  <TableCell className="text-sm">{e.region}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{e.motivoProceso}</TableCell>
                </TableRow>
              ))}
              {revisionExc.length === 0 && (
                <TableRow><TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-6">Sin eventos en revisión excepcional.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!openId} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {open && calc && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <StatusBadge status={open.estado} /> {open.nombre}
                </DialogTitle>
                <p className="text-xs text-muted-foreground">{tipoEntregaLabel[open.tipo]} · {open.periodo} · Analista: {open.analista ?? "—"}</p>
              </DialogHeader>

              <Tabs defaultValue="vista">
                <TabsList>
                  <TabsTrigger value="vista">Vista previa</TabsTrigger>
                  <TabsTrigger value="audiencia">Audiencia calculada</TabsTrigger>
                  <TabsTrigger value="historial">Comentarios e historial</TabsTrigger>
                </TabsList>

                <TabsContent value="vista" className="space-y-2">
                  <Card>
                    <CardContent className="p-4 space-y-3">
                      <p className="text-xs text-muted-foreground italic">{config.descargo}</p>
                      {open.bloques.filter(b=>b.visible).map(b => {
                        const ev = b.eventoId ? events.find(e => e.id === b.eventoId) : null;
                        return (
                          <div key={b.id} className="rounded-md border bg-muted/20 p-3">
                            <div className="text-xs uppercase tracking-wider text-muted-foreground">{b.tipo}</div>
                            <div className="font-semibold text-sm">{b.titulo}</div>
                            {ev ? (
                              <div className="mt-1 text-sm">
                                <div className="flex items-center gap-2"><PriorityBadge p={ev.prioridad} /><span className="text-xs text-muted-foreground">{ev.tipoEvento}</span></div>
                                <div className="font-medium mt-1">{ev.titulo}</div>
                                <div className="text-xs text-muted-foreground">{ev.resumen}</div>
                              </div>
                            ) : (
                              <div className="text-sm whitespace-pre-wrap">{b.contenido}</div>
                            )}
                          </div>
                        );
                      })}
                      <Button asChild variant="outline" size="sm"><Link to={`/reportes/${open.id}/analisis`}><Eye className="h-3.5 w-3.5" /> Ver análisis completo</Link></Button>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="audiencia">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4" /> Audiencia calculada automáticamente</CardTitle>
                      <p className="text-xs text-muted-foreground">Solo lectura · El sistema cruza zona, corredor, sector, frecuencia y nivel de alerta de cada contacto.</p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                        <Mini icon={Building2} label="Empresas" value={calc.empresas.size} />
                        <Mini icon={Users} label="Contactos incluidos" value={calc.incluidos.length} />
                        <Mini icon={XCircle} label="Excluidos" value={calc.excluidos.length} />
                        <Mini icon={Send} label="Sectores" value={calc.sectores.size} />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <b>Regiones:</b> {Array.from(calc.regiones).join(", ") || "—"}<br/>
                        <b>Corredores:</b> {Array.from(calc.corredores).join(", ") || "—"}
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <div className="k2-section-title mb-1">Incluidos · motivos</div>
                          <div className="max-h-72 overflow-auto rounded border">
                            <Table>
                              <TableHeader><TableRow><TableHead>Contacto</TableHead><TableHead>Cargo</TableHead><TableHead>Empresa</TableHead><TableHead>Motivo</TableHead></TableRow></TableHeader>
                              <TableBody>
                                {calc.incluidos.slice(0, 60).map(({ contacto, motivos }) => (
                                  <TableRow key={contacto.id}>
                                    <TableCell className="text-xs">{contacto.nombre}</TableCell>
                                    <TableCell className="text-xs">{contacto.cargo}</TableCell>
                                    <TableCell className="text-xs">{contacto.empresa}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{motivos.join(" · ")}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                          {calc.incluidos.length > 60 && <div className="text-[11px] text-muted-foreground mt-1">Mostrando 60 de {calc.incluidos.length}.</div>}
                        </div>
                        <div>
                          <div className="k2-section-title mb-1">Excluidos · motivos</div>
                          <div className="max-h-72 overflow-auto rounded border">
                            <Table>
                              <TableHeader><TableRow><TableHead>Contacto</TableHead><TableHead>Empresa</TableHead><TableHead>Motivo</TableHead></TableRow></TableHeader>
                              <TableBody>
                                {calc.excluidos.slice(0, 60).map(({ contacto, motivo }) => (
                                  <TableRow key={contacto.id}>
                                    <TableCell className="text-xs">{contacto.nombre}<div className="text-[10px] text-muted-foreground">{contacto.cargo}</div></TableCell>
                                    <TableCell className="text-xs">{contacto.empresa}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{motivo}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="historial">
                  <Card>
                    <CardContent className="p-4 space-y-2 text-sm">
                      {(open.comentariosAprobacion ?? []).length === 0 && <div className="text-muted-foreground text-xs">Sin comentarios aún.</div>}
                      {(open.comentariosAprobacion ?? []).map((c, i) => (
                        <div key={i} className="rounded-md border bg-muted/20 p-2 text-xs">
                          <div className="font-semibold capitalize">{c.autor} ({c.rol}) · {c.tipo.replace("_"," ")}</div>
                          <div className="text-muted-foreground">{new Date(c.fecha).toLocaleString("es-PE")}</div>
                          <div className="mt-1 text-sm">{c.texto}</div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <div className="space-y-2 border-t pt-3">
                <label className="k2-section-title">Comentario para el analista (opcional)</label>
                <Textarea rows={2} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Indique cambios solicitados o motivo del rechazo." />
              </div>

              <DialogFooter className="flex flex-wrap gap-2">
                {(open.estado === "borrador" || open.estado === "en_edicion") && (
                  <Button variant="outline" onClick={() => enviarRevision(open.id)}><MessageSquare className="h-4 w-4" /> Enviar a revisión</Button>
                )}
                <Button variant="outline" onClick={() => solicitarCambios(open.id)}><MessageSquare className="h-4 w-4" /> Solicitar cambios</Button>
                <Button variant="destructive" onClick={() => rechazar(open.id)}><XCircle className="h-4 w-4" /> Rechazar</Button>
                <Button variant="outline" onClick={() => aprobar(open.id, true)}><Clock className="h-4 w-4" /> Aprobar y programar</Button>
                <Button onClick={() => aprobar(open.id, false)}><CheckCircle2 className="h-4 w-4" /> Aprobar y activar distribución automática</Button>
              </DialogFooter>
              <p className="text-[11px] text-muted-foreground">Mientras el modo prueba esté activo, la distribución queda registrada como simulación de entrega.</p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Mini({ icon: Icon, label, value }: any) {
  return (
    <div className="rounded-md border bg-card p-2">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon className="h-3.5 w-3.5" /> {label}</div>
      <div className="mt-0.5 text-lg font-semibold">{value}</div>
    </div>
  );
}
