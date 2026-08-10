import { useMemo, useState } from "react";
import { useK2 } from "@/store/k2Store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/k2/StatusBadge";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import { tipoEntregaLabel } from "@/lib/labels";
import { calcularAudiencia } from "@/lib/segmentation";

export default function Distribucion() {
  const { deliverables, deliveries, subscribers, events, deliverableAnalytics, config } = useK2();

  const [tipo, setTipo] = useState("todos");
  const [estadoF, setEstadoF] = useState("todos");
  const [q, setQ] = useState("");

  const filas = useMemo(() => {
    return deliverables
      .filter(d => tipo === "todos" || d.tipo === tipo)
      .filter(d => estadoF === "todos" || d.estado === estadoF)
      .filter(d => !q || d.nombre.toLowerCase().includes(q.toLowerCase()))
      .map(d => {
        const a = deliverableAnalytics.find(x => x.deliverableId === d.id);
        const calc = calcularAudiencia(d, subscribers, events);
        return { d, a, calc };
      });
  }, [deliverables, tipo, estadoF, q, deliverableAnalytics, subscribers, events]);

  return (
    <div className="space-y-4 p-3 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Distribución e historial</h1>
        <p className="text-sm text-muted-foreground">Historial de distribución automática y simulada · Datos de prueba</p>
      </header>

      <Card className="border-accent/40 bg-accent/10">
        <CardContent className="flex items-start gap-3 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 text-accent" />
          <div>
            <div className="font-semibold">Simulación de distribución activa</div>
            <div className="text-muted-foreground">Los envíos quedan registrados como <strong>simulación de entrega</strong>. Ningún correo real es enviado. El prefijo <code className="font-mono">{config.prefijoAsunto}</code> se aplica a todos los asuntos.</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-2 p-3 md:grid-cols-4">
          <Input placeholder="Buscar entregable…" value={q} onChange={(e)=>setQ(e.target.value)} />
          <Select value={tipo} onValueChange={setTipo}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los tipos</SelectItem>
              {Object.entries(tipoEntregaLabel).map(([k,v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={estadoF} onValueChange={setEstadoF}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              {["borrador","en_revision","cambios_solicitados","aprobado","programado","enviado","archivado"].map(s => <SelectItem key={s} value={s}>{s.replace("_"," ")}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="self-center text-xs text-muted-foreground flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-success" /> {filas.length} entregables</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Distribuciones registradas</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entregable</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Programación</TableHead>
                <TableHead className="text-right">Empresas</TableHead>
                <TableHead className="text-right">Contactos</TableHead>
                <TableHead className="text-right">Excluidos</TableHead>
                <TableHead className="text-right">Apertura</TableHead>
                <TableHead className="text-right">Lecturas</TableHead>
                <TableHead>Resultado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filas.map(({ d, a, calc }) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium max-w-xs"><div className="truncate">{d.nombre}</div><div className="text-xs text-muted-foreground">Analista: {d.analista ?? "—"}</div></TableCell>
                  <TableCell className="text-sm">{tipoEntregaLabel[d.tipo]}</TableCell>
                  <TableCell><StatusBadge status={d.estado} /></TableCell>
                  <TableCell className="text-xs">
                    {d.programadoPara
                      ? `Programado: ${new Date(d.programadoPara).toLocaleString("es-PE")}`
                      : new Date(d.ultimaEdicion).toLocaleString("es-PE")}
                  </TableCell>
                  <TableCell className="text-right text-sm">{calc.empresas.size}</TableCell>
                  <TableCell className="text-right text-sm">{calc.incluidos.length}</TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">{calc.excluidos.length}</TableCell>
                  <TableCell className="text-right text-sm">{a?.aperturasEstimadas ?? "—"}</TableCell>
                  <TableCell className="text-right text-sm">{a?.lecturasVerificadas ?? "—"}</TableCell>
                  <TableCell>
                    {d.estado === "enviado"
                      ? <Badge variant="secondary" className="bg-success/10 text-success">Distribuido (simulación)</Badge>
                      : d.estado === "programado"
                      ? <Badge variant="secondary" className="bg-accent/15">Programado</Badge>
                      : <Badge variant="secondary" className="bg-muted text-muted-foreground">Pendiente</Badge>}
                  </TableCell>
                </TableRow>
              ))}
              {filas.length === 0 && (
                <TableRow><TableCell colSpan={10} className="text-center text-sm text-muted-foreground py-8">Sin distribuciones para los filtros aplicados.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Bitácora de simulaciones recientes</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Asunto</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deliveries.slice(0, 15).map((dl) => {
                const sub = subscribers.find(s => s.id === dl.perfilId) ?? subscribers.find(s => s.email === dl.email);
                return (
                  <TableRow key={dl.id}>
                    <TableCell className="text-xs">{new Date(dl.fecha).toLocaleString("es-PE")}</TableCell>
                    <TableCell className="text-sm">{dl.asunto}</TableCell>
                    <TableCell className="text-sm">{sub?.nombre ?? dl.email}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sub?.cargo ?? "—"}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sub?.empresa ?? "—"}</TableCell>
                    <TableCell><Badge variant="secondary" className="bg-muted text-muted-foreground capitalize">{dl.estado.replace("simulado_","")} (simulación)</Badge></TableCell>
                  </TableRow>
                );
              })}
              {deliveries.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-6 text-muted-foreground text-sm">Sin simulaciones registradas.</TableCell></TableRow>}
            </TableBody>
          </Table>
          <p className="mt-2 text-[11px] text-muted-foreground">Todos los registros son <strong>simulación de entrega</strong>.</p>
        </CardContent>
      </Card>
    </div>
  );
}
