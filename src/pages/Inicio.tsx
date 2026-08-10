import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users, UserPlus, MailOpen, BookOpen, UserCheck,
  Info, Clock, ShieldCheck,
} from "lucide-react";
import { useK2 } from "@/store/k2Store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip as RTooltip, CartesianGrid } from "recharts";
import { tipoEntregaLabel } from "@/lib/labels";

type PeriodKey = "7d" | "30d" | "mes" | "custom";

function Kpi({ label, value, hint, tone, icon: Icon, help }: any) {
  return (
    <Card className="k2-tech-card border-border/60">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="k2-section-title flex items-center gap-1">
              {label}
              {help && (
                <Tooltip>
                  <TooltipTrigger asChild><Info className="h-3 w-3 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent className="max-w-xs text-xs">{help}</TooltipContent>
                </Tooltip>
              )}
            </div>
            <div className={`mt-1 text-3xl font-semibold tracking-tight ${tone === "good" ? "text-primary" : tone === "warn" ? "text-warning" : "text-foreground"}`}>{value}</div>
            {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
          </div>
          {Icon && (
            <div className="rounded-md bg-primary/10 p-2 text-primary ring-1 ring-primary/20">
              <Icon className="h-4 w-4" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Inicio() {
  const { subscribers, deliverables, deliverableAnalytics, events, sources } = useK2();
  const [period, setPeriod] = useState<PeriodKey>("30d");

  const periodDays = period === "7d" ? 7 : period === "30d" ? 30 : period === "mes" ? new Date().getDate() : 30;
  const since = useMemo(() => Date.now() - periodDays * 24 * 3600 * 1000, [periodDays]);

  const totales = subscribers.length;
  const nuevos = subscribers.filter(s => new Date(s.fechaAlta).getTime() >= since).length;
  const activos = subscribers.filter(s => s.activo).length;

  const totEnv = deliverableAnalytics.reduce((a,b)=>a+b.enviados,0) || 1;
  const totAp = deliverableAnalytics.reduce((a,b)=>a+b.aperturasEstimadas,0);
  const totLec = deliverableAnalytics.reduce((a,b)=>a+b.lecturasVerificadas,0);
  const tasaApertura = Math.round((totAp / totEnv) * 100);


  const porTipo = useMemo(() => {
    const tipos: Array<"alerta"|"radar"|"semanal"|"mensual"> = ["alerta","radar","semanal","mensual"];
    return tipos.map((t) => {
      const ds = deliverables.filter(d => d.tipo === t);
      const ids = new Set(ds.map(d => d.id));
      const a = deliverableAnalytics.filter(x => ids.has(x.deliverableId));
      const enviados = a.reduce((s,x)=>s+x.enviados, 0);
      const aperturas = a.reduce((s,x)=>s+x.aperturasEstimadas, 0);
      const lecturas = a.reduce((s,x)=>s+x.lecturasVerificadas, 0);
      const util = a.length ? Math.round(a.reduce((s,x)=>s+x.valoracionUtil,0)/a.length) : 0;
      return { tipo: t, label: tipoEntregaLabel[t], enviados, aperturas, lecturas, util };
    });
  }, [deliverables, deliverableAnalytics]);

  const mejores = useMemo(() => {
    return deliverableAnalytics.map(a => {
      const d = deliverables.find(x => x.id === a.deliverableId);
      return { ...a, nombre: d?.nombre ?? a.deliverableId, tipo: d?.tipo ?? "—" };
    }).sort((a,b)=>b.lecturasVerificadas-a.lecturasVerificadas).slice(0, 5);
  }, [deliverableAnalytics, deliverables]);

  const porSector = useMemo(() => {
    const m: Record<string, number> = {};
    subscribers.filter(s => s.activo).forEach(s => { m[s.sector] = (m[s.sector] ?? 0) + 1; });
    return Object.entries(m).map(([k,v]) => ({ name: k, value: v })).sort((a,b)=>b.value-a.value);
  }, [subscribers]);
  const porEmpresa = useMemo(() => {
    const m: Record<string, number> = {};
    subscribers.filter(s=>s.activo).forEach(s => { m[s.empresa] = (m[s.empresa] ?? 0) + 1; });
    return Object.entries(m).map(([k,v]) => ({ empresa: k, contactos: v })).sort((a,b)=>b.contactos-a.contactos).slice(0,6);
  }, [subscribers]);
  const porCargo = useMemo(() => {
    const m: Record<string, number> = {};
    subscribers.filter(s=>s.activo).forEach(s => { m[s.cargo] = (m[s.cargo] ?? 0) + 1; });
    return Object.entries(m).map(([k,v]) => ({ cargo: k, contactos: v })).sort((a,b)=>b.contactos-a.contactos).slice(0,6);
  }, [subscribers]);
  const porRegion = useMemo(() => {
    const m: Record<string, number> = {};
    subscribers.filter(s=>s.activo).forEach(s => { m[s.region] = (m[s.region] ?? 0) + 1; });
    return Object.entries(m).map(([k,v]) => ({ region: k, contactos: v })).sort((a,b)=>b.contactos-a.contactos).slice(0,6);
  }, [subscribers]);

  // Oportunidades: empresas con ≥3 contactos activos
  const oportunidades = useMemo(() => {
    const m: Record<string, { sector: string; contactos: number }> = {};
    subscribers.filter(s=>s.activo).forEach(s => {
      m[s.empresa] = { sector: s.sector, contactos: (m[s.empresa]?.contactos ?? 0) + 1 };
    });
    return Object.entries(m).map(([empresa,v]) => ({ empresa, ...v }))
      .filter(x => x.contactos >= 3).sort((a,b)=>b.contactos-a.contactos).slice(0, 5);
  }, [subscribers]);


  const ultimosAprobados = deliverables.filter(d => d.estado === "aprobado" || d.estado === "enviado").slice(0, 4);
  const proximosEnvios = deliverables.filter(d => d.estado === "programado").slice(0, 4);

  return (
    <div className="space-y-6 p-3 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">K2</h1>
          <p className="text-sm text-muted-foreground">Crecimiento, consumo y valor percibido del contenido</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={(v)=>setPeriod(v as PeriodKey)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Últimos 7 días</SelectItem>
              <SelectItem value="30d">Últimos 30 días</SelectItem>
              <SelectItem value="mes">Este mes</SelectItem>
              <SelectItem value="custom">Personalizado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <Kpi label="Suscriptores totales" value={totales} icon={Users} hint="Audiencia simulada del piloto" />
        <Kpi label="Nuevos del periodo" value={nuevos} icon={UserPlus} tone="good" hint={`Alta en ${periodDays}d`} />
        <Kpi label="Apertura estimada" value={`${tasaApertura}%`} icon={MailOpen}
          help="Señal de apertura del correo. No equivale a lectura verificada." />
        <Kpi label="Lecturas verificadas" value={totLec} icon={BookOpen}
          help="Interacción registrada al abrir el reporte, visitar el análisis ampliado o hacer clic en contenido." />
        <Kpi label="Suscriptores activos" value={activos} icon={UserCheck} hint={`${Math.round(activos/totales*100)}% de la base`} />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Rendimiento por tipo de entrega</CardTitle>
          <p className="text-xs text-muted-foreground">Comparativo de envíos, apertura estimada y lecturas verificadas.</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Enviados</TableHead>
                <TableHead className="text-right">Apertura estimada</TableHead>
                <TableHead className="text-right">Lecturas verificadas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {porTipo.map(r => (
                <TableRow key={r.tipo}>
                  <TableCell className="font-medium">{r.label}</TableCell>
                  <TableCell className="text-right text-sm">{r.enviados}</TableCell>
                  <TableCell className="text-right text-sm">{r.aperturas} <span className="text-muted-foreground">({r.enviados ? Math.round(r.aperturas/r.enviados*100) : 0}%)</span></TableCell>
                  <TableCell className="text-right text-sm">{r.lecturas} <span className="text-muted-foreground">({r.enviados ? Math.round(r.lecturas/r.enviados*100) : 0}%)</span></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-base">Contenido con mejor desempeño</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entregable</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Lecturas</TableHead>
                  <TableHead className="text-right">Empresas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mejores.map(m => (
                  <TableRow key={m.deliverableId}>
                    <TableCell className="font-medium max-w-xs"><div className="truncate">{m.nombre}</div></TableCell>
                    <TableCell className="text-sm">{tipoEntregaLabel[m.tipo as string] ?? m.tipo}</TableCell>
                    <TableCell className="text-right text-sm">{m.lecturasVerificadas}</TableCell>
                    <TableCell className="text-right text-sm">{m.empresasAlcanzadas}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Señales de oportunidad</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {oportunidades.map(o => (
              <div key={o.empresa} className="rounded-md border bg-muted/20 p-2.5">
                <div className="font-medium">{o.empresa}</div>
                <div className="text-xs text-muted-foreground capitalize">{o.sector} · {o.contactos} contactos activos</div>
              </div>
            ))}
            <p className="text-[11px] text-muted-foreground pt-1">Empresas con varios contactos activos o alta interacción. No constituyen leads comerciales aún.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Audiencias más activas</CardTitle>
          <p className="text-xs text-muted-foreground">Sectores, empresas, cargos y regiones con mayor interacción.</p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="sector">
            <TabsList>
              <TabsTrigger value="sector">Sectores</TabsTrigger>
              <TabsTrigger value="empresa">Empresas</TabsTrigger>
              <TabsTrigger value="cargo">Cargos</TabsTrigger>
              <TabsTrigger value="region">Regiones</TabsTrigger>
            </TabsList>

            <div className="mt-3 h-56">
              <ResponsiveContainer>
                <BarChart data={porSector}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <RTooltip contentStyle={{ background:"hsl(var(--popover))", border:"1px solid hsl(var(--border))", borderRadius:6, fontSize:12, color:"hsl(var(--foreground))" }} cursor={{ fill: "hsl(var(--primary) / 0.08)" }} />
                  <Bar dataKey="value" radius={[4,4,0,0]} fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <RankList title="Empresas con más contactos activos" rows={porEmpresa.map(r=>({ label: r.empresa, value: r.contactos }))} />
              <RankList title="Cargos con mayor lectura" rows={porCargo.map(r=>({ label: r.cargo, value: r.contactos }))} />
              <RankList title="Regiones con más interés" rows={porRegion.map(r=>({ label: r.region, value: r.contactos }))} />
            </div>
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Últimos reportes aprobados y distribuidos</CardTitle></CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            {ultimosAprobados.map(d => (
              <div key={d.id} className="flex items-center justify-between rounded-md border bg-muted/20 p-2">
                <div className="min-w-0">
                  <div className="font-medium truncate">{d.nombre}</div>
                  <div className="text-xs text-muted-foreground capitalize">{tipoEntregaLabel[d.tipo]} · {new Date(d.ultimaEdicion).toLocaleDateString("es-PE")}</div>
                </div>
                <Button asChild size="sm" variant="outline"><Link to={`/reportes/${d.id}/analisis`}>Ver</Link></Button>
              </div>
            ))}
            {ultimosAprobados.length === 0 && <p className="text-xs text-muted-foreground">Sin reportes aprobados aún.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4" /> Próximos envíos automáticos</CardTitle></CardHeader>
          <CardContent className="space-y-1.5 text-sm">
            {proximosEnvios.map(d => (
              <div key={d.id} className="flex items-center justify-between rounded-md border bg-muted/20 p-2">
                <div className="min-w-0">
                  <div className="font-medium truncate">{d.nombre}</div>
                  <div className="text-xs text-muted-foreground">Programado: {d.programadoPara ? new Date(d.programadoPara).toLocaleString("es-PE") : "—"}</div>
                </div>
                <Button asChild size="sm" variant="outline"><Link to="/distribucion">Detalle</Link></Button>
              </div>
            ))}
            {proximosEnvios.length === 0 && <p className="text-xs text-muted-foreground">Sin envíos programados.</p>}
          </CardContent>
        </Card>
      </div>


      <Card className="bg-muted/30">
        <CardContent className="p-4 text-xs text-muted-foreground space-y-1">
          <div className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="h-3.5 w-3.5" /> Glosario rápido</div>
          <div><b>Crítico:</b> requiere atención inmediata · <b>Alto:</b> atención prioritaria · <b>Medio:</b> monitoreo y prevención · <b>Bajo:</b> contexto general y posibles oportunidades.</div>
          <div><b>Apertura estimada:</b> el correo fue abierto. <b>Lectura verificada:</b> interacción con el reporte web o análisis ampliado.</div>
        </CardContent>
      </Card>
    </div>
  );
}

function RankList({ title, rows }: { title: string; rows: { label: string; value: number }[] }) {
  const max = rows.reduce((m,r)=>Math.max(m, r.value), 0) || 1;
  return (
    <div>
      <div className="k2-section-title mb-2">{title}</div>
      <ul className="space-y-1 text-xs">
        {rows.map(r => (
          <li key={r.label}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="truncate pr-2">{r.label}</span>
              <span className="font-semibold">{r.value}</span>
            </div>
            <div className="h-1 rounded bg-muted overflow-hidden"><div className="h-full bg-primary" style={{ width: `${(r.value/max)*100}%` }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

