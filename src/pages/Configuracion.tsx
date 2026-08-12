import { useState } from "react";
import { useK2 } from "@/store/k2Store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { AlertTriangle, ShieldCheck, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { prospectosMineria } from "@/data/prospectosMineria";

const PAGINAS_PUBLICAS = [
  { label: "Formulario de suscripción minera", href: "/suscribirse-mineria" },
  { label: "Noticias por zona — Norte", href: "/reporte/zona/norte" },
  { label: "Noticias por zona — Centro", href: "/reporte/zona/centro" },
  { label: "Noticias por zona — Sur", href: "/reporte/zona/sur" },
  {
    label: `Reporte de ejemplo — ${prospectosMineria[0].empresa}`,
    href: `/reporte/${prospectosMineria[0].id}`,
  },
];

const PALETTE_PRIMARIO = [
  { name: "Grafito ejecutivo", hsl: "220 35% 18%" },
  { name: "Azul corporativo", hsl: "215 70% 35%" },
  { name: "Verde inteligencia", hsl: "150 50% 30%" },
  { name: "Borgoña sobrio", hsl: "350 50% 35%" },
];
const PALETTE_ACENTO = [
  { name: "Dorado seguridad", hsl: "40 85% 50%" },
  { name: "Naranja alerta", hsl: "20 90% 55%" },
  { name: "Verde acción", hsl: "150 60% 45%" },
];
const PALETTE_FONDO = [
  { name: "Claro institucional", hsl: "210 25% 98%" },
  { name: "Crema ejecutiva", hsl: "40 25% 97%" },
  { name: "Gris frío", hsl: "215 15% 96%" },
];

export default function Configuracion() {
  const config = useK2((s) => s.config);
  const update = useK2((s) => s.updateConfig);
  const reset = useK2((s) => s.resetSeed);
  const user = useK2((s) => s.currentUser);

  const [nuevoEmail, setNuevoEmail] = useState("");
  const [step1, setStep1] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const isAdmin = user?.rol === "admin";

  const removeEmail = (e: string) => update({ emailsPermitidos: config.emailsPermitidos.filter(x => x !== e) });
  const addEmail = () => {
    if (!nuevoEmail.includes("@")) { toast({ title: "Email inválido", variant: "destructive" }); return; }
    update({ emailsPermitidos: Array.from(new Set([...config.emailsPermitidos, nuevoEmail])) });
    setNuevoEmail("");
  };

  const habilitarReal = () => {
    update({ envioRealPermitido: true });
    toast({ title: "Envío real habilitado", description: "Confirme con cuidado antes de cada envío.", variant: "destructive" });
  };

  return (
    <div className="space-y-4 p-3 sm:p-6 max-w-5xl">
      <header>
        <h1 className="text-2xl font-semibold">Configuración</h1>
        <p className="text-sm text-muted-foreground">Operación, marca, audiencias y opciones avanzadas</p>
      </header>

      <Tabs defaultValue="operacion">
        <TabsList>
          <TabsTrigger value="operacion">Operación</TabsTrigger>
          <TabsTrigger value="marca">Marca y plantillas</TabsTrigger>
          <TabsTrigger value="audiencias">Suscriptores</TabsTrigger>
          {isAdmin && <TabsTrigger value="avanzado">Avanzado</TabsTrigger>}
        </TabsList>

        <TabsContent value="operacion" className="space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Páginas públicas</CardTitle><p className="text-xs text-muted-foreground">Previsualice las pantallas públicas tal como las ve un suscriptor o prospecto. Cada enlace abre en una pestaña nueva.</p></CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {PAGINAS_PUBLICAS.map((p) => (
                <a key={p.href} href={p.href} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-md border bg-muted/20 p-3 text-sm hover:bg-muted/40 transition-colors">
                  <span>{p.label}</span>
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                </a>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Modo prueba</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Row label="Modo prueba activo" hint="Bloquea envíos externos. Mantenga activo durante el MVP.">
                <Switch checked={config.modoPruebaActivo} onCheckedChange={(v) => update({ modoPruebaActivo: v })} />
              </Row>
              <Row label="Permitir envío real" hint="Solo cuando exista integración de correo real (fase 2). Requiere doble confirmación.">
                <div className="flex items-center gap-2">
                  <span className={`text-xs ${config.envioRealPermitido ? "text-destructive font-semibold" : "text-muted-foreground"}`}>{config.envioRealPermitido ? "HABILITADO" : "BLOQUEADO"}</span>
                  {!config.envioRealPermitido ? (
                    <AlertDialog onOpenChange={() => setStep1(false)}>
                      <AlertDialogTrigger asChild><Button variant="outline" size="sm">Solicitar habilitación</Button></AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" /> Habilitar envío real</AlertDialogTitle>
                          <AlertDialogDescription>Permitirá envíos reales cuando se conecte una integración de correo. Mientras MODO PRUEBA siga activo, los envíos seguirán bloqueados.</AlertDialogDescription>
                        </AlertDialogHeader>
                        {!step1 ? (
                          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><Button variant="destructive" onClick={() => setStep1(true)}>Continuar (1/2)</Button></AlertDialogFooter>
                        ) : (
                          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={habilitarReal} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Confirmar (2/2)</AlertDialogAction></AlertDialogFooter>
                        )}
                      </AlertDialogContent>
                    </AlertDialog>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => update({ envioRealPermitido: false })}>Volver a bloquear</Button>
                  )}
                </div>
              </Row>
              <Row label="Prefijo obligatorio de asunto" hint="Aplicado a todos los envíos del MVP.">
                <Input value={config.prefijoAsunto} onChange={(e) => update({ prefijoAsunto: e.target.value })} className="w-32" />
              </Row>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Lista blanca interna</CardTitle><p className="text-xs text-muted-foreground">Correos internos autorizados a recibir simulaciones del MVP o futuras pruebas reales.</p></CardHeader>
            <CardContent className="space-y-2">
              <div className="flex gap-2">
                <Input placeholder="nuevo@k2risk.local" value={nuevoEmail} onChange={(e) => setNuevoEmail(e.target.value)} />
                <Button onClick={addEmail}>Agregar</Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {config.emailsPermitidos.map((e) => (
                  <button key={e} onClick={() => removeEmail(e)} className="k2-chip border bg-muted text-xs hover:bg-destructive/10 hover:text-destructive">
                    {e} ×
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Programación de entregas automáticas</CardTitle></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              <Field label="Hora de Radar Diario"><Input type="time" value={config.horaRadarDiario} onChange={(e)=>update({ horaRadarDiario: e.target.value })} /></Field>
              <Field label="Día de Panorama Semanal">
                <Select value={config.diaPanoramaSemanal} onValueChange={(v)=>update({ diaPanoramaSemanal: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["lunes","martes","miércoles","jueves","viernes","sábado","domingo"].map(d=><SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </Field>
              <Field label="Hora de Panorama Semanal"><Input type="time" value={config.horaPanoramaSemanal} onChange={(e)=>update({ horaPanoramaSemanal: e.target.value })} /></Field>
              <Field label="Día del mes — Informe Mensual"><Input type="number" min={1} max={28} value={config.diaInformeMensual} onChange={(e)=>update({ diaInformeMensual: Number(e.target.value) })} /></Field>
              <Field label="Hora — Informe Mensual"><Input type="time" value={config.horaInformeMensual} onChange={(e)=>update({ horaInformeMensual: e.target.value })} /></Field>
              <Field label="Duración de alertas activas (horas)"><Input type="number" min={1} value={config.duracionAlertaHoras} onChange={(e)=>update({ duracionAlertaHoras: Number(e.target.value) })} /></Field>
              <Row label="Aprobación obligatoria antes de distribuir" hint="Gerencia debe aprobar todos los reportes."><Switch checked={config.aprobacionObligatoria} onCheckedChange={(v)=>update({ aprobacionObligatoria: v })} /></Row>
              <Row label="Distribución automática tras aprobación" hint="Activa la distribución apenas se aprueba el reporte."><Switch checked={config.distribucionAutomatica} onCheckedChange={(v)=>update({ distribucionAutomatica: v })} /></Row>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Política de validación de información</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-2">
              <Policy titulo="Fuentes oficiales" texto="La información institucional puede generar alertas según el impacto detectado." />
              <Policy titulo="Fuentes especializadas y medios confiables" texto="El sistema busca validación adicional antes de incluirlas en alertas o reportes." />
              <Policy titulo="Información no verificable" texto="No se distribuye a suscriptores ni genera alertas." />
              {isAdmin && (
                <Button variant="outline" size="sm" onClick={() => setShowAdvanced(s=>!s)}>{showAdvanced ? "Ocultar" : "Ver"} reglas avanzadas</Button>
              )}
              {showAdvanced && (
                <ul className="text-xs space-y-1 list-disc pl-5 pt-2 border-t mt-2">
                  {config.reglasFiabilidad.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marca" className="space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Identidad del producto</CardTitle></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              <Field label="Nombre del producto"><Input value={config.nombreProducto} onChange={(e)=>update({ nombreProducto: e.target.value })} /></Field>
              <Field label="Subtítulo"><Input value={config.subtituloProducto} onChange={(e)=>update({ subtituloProducto: e.target.value })} /></Field>
              <Field label="Firma de correo"><Input value={config.firmaCorreo} onChange={(e)=>update({ firmaCorreo: e.target.value })} /></Field>
              <Field label="Texto de descargo"><Input value={config.descargo} onChange={(e)=>update({ descargo: e.target.value })} /></Field>
              <Field label="Pie legal" className="md:col-span-2"><Textarea rows={2} value={config.pieLegal} onChange={(e)=>update({ pieLegal: e.target.value })} /></Field>
              <Field label="CTA comercial" className="md:col-span-2"><Textarea rows={2} value={config.ctaComercial} onChange={(e)=>update({ ctaComercial: e.target.value })} /></Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Paleta visual</CardTitle><p className="text-xs text-muted-foreground">Seleccione una muestra. Los códigos técnicos se gestionan internamente.</p></CardHeader>
            <CardContent className="space-y-3">
              <Swatches title="Color principal" current={config.tokensMarca.primario} options={PALETTE_PRIMARIO} onPick={(hsl) => update({ tokensMarca: { ...config.tokensMarca, primario: hsl } })} />
              <Swatches title="Color de acento" current={config.tokensMarca.acento} options={PALETTE_ACENTO} onPick={(hsl) => update({ tokensMarca: { ...config.tokensMarca, acento: hsl } })} />
              <Swatches title="Fondo de reportes" current={"210 25% 98%"} options={PALETTE_FONDO} onPick={() => toast({ title: "Aplicado a previsualización" })} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Plantillas de entrega</CardTitle></CardHeader>
            <CardContent className="grid gap-2 md:grid-cols-2 text-sm">
              {["Alerta K2","Diario","Semanal","Mensual"].map(t => (
                <div key={t} className="rounded-md border bg-muted/20 p-3">
                  <div className="font-medium">{t}</div>
                  <div className="text-xs text-muted-foreground">Plantilla activa · Editor visual en fase 2</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audiencias" className="space-y-3">
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Preferencias por defecto</CardTitle></CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2 text-sm">
              <Field label="Frecuencia predeterminada"><Select defaultValue="diario"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["alertas","diario","semanal","mensual"].map(f=><SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent></Select></Field>
              <Field label="Nivel de alerta predeterminado"><Select defaultValue="p1_p2"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="solo_p1">Solo Crítico</SelectItem><SelectItem value="p1_p2">Crítico y Alto</SelectItem><SelectItem value="p1_p2_p3">Crítico, Alto y Medio</SelectItem><SelectItem value="todas">Todas relevantes</SelectItem></SelectContent></Select></Field>
              <Field label="Canal principal"><Select defaultValue="email"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="email">Email</SelectItem><SelectItem value="whatsapp">WhatsApp (fase 2)</SelectItem></SelectContent></Select></Field>
              <Field label="Consentimiento requerido"><Switch defaultChecked /></Field>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Configuración de bajas</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>Las bajas se procesan automáticamente desde el enlace del correo (fase 2). En el MVP se gestionan manualmente desde la tabla de suscriptores.</p>
              <p>Texto de baja sugerido: <i>"Si ya no desea recibir inteligencia K2, puede solicitar la baja en cualquier momento."</i></p>
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="avanzado" className="space-y-3">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Reglas avanzadas — Solo Administrador</CardTitle></CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="rounded-md border bg-muted/20 p-3">
                  <div className="font-medium">Reglas de fuentes</div>
                  <div className="text-xs text-muted-foreground">Reglas de activación, deduplicación y manejo de conflictos. Editor avanzado en fase 2.</div>
                </div>
                <div className="rounded-md border bg-muted/20 p-3">
                  <div className="font-medium">Reglas de segmentación</div>
                  <div className="text-xs text-muted-foreground">Cruces de zona, corredor, activo, frecuencia y nivel de alerta.</div>
                </div>
                <div className="rounded-md border bg-muted/20 p-3">
                  <div className="font-medium">Reglas internas de prioridad</div>
                  <div className="text-xs text-muted-foreground">Niveles Crítico, Alto, Medio y Bajo con definiciones del producto.</div>
                </div>
                <div className="rounded-md border bg-muted/20 p-3">
                  <div className="font-medium">Auditoría</div>
                  <div className="text-xs text-muted-foreground">Trazabilidad de aprobaciones, distribuciones y excepciones puntuales.</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Variables de envío (fase 2)</CardTitle></CardHeader>
              <CardContent className="grid gap-2 md:grid-cols-2 text-sm">
                <Input placeholder="Proveedor de correo" disabled />
                <Input placeholder="Identificador de cuenta" disabled />
                <Input placeholder="Remitente verificado" disabled />
                <Input placeholder="Dominio autorizado" disabled />
                <p className="md:col-span-2 text-xs text-muted-foreground">Estos campos se habilitarán al integrar Lovable Cloud con un proveedor de correo real.</p>
              </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={() => { reset(); toast({ title: "Datos de demo restablecidos" }); }}>
                Restablecer datos demo
              </Button>
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function Row({ label, hint, children }: any) {
  return (
    <div className="flex items-start justify-between gap-4 border-b pb-3 last:border-0 last:pb-0">
      <div><div className="text-sm font-medium">{label}</div><div className="text-xs text-muted-foreground">{hint}</div></div>
      <div>{children}</div>
    </div>
  );
}

function Field({ label, children, className }: any) {
  return <div className={`space-y-1 ${className ?? ""}`}><label className="k2-section-title">{label}</label>{children}</div>;
}

function Policy({ titulo, texto }: any) {
  return (
    <div className="rounded-md border bg-muted/20 p-3">
      <div className="font-medium">{titulo}</div>
      <div className="text-xs text-muted-foreground">{texto}</div>
    </div>
  );
}

function Swatches({ title, current, options, onPick }: any) {
  return (
    <div>
      <div className="k2-section-title mb-1">{title}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o: any) => {
          const active = current === o.hsl;
          return (
            <button key={o.hsl} onClick={() => onPick(o.hsl)}
              className={`rounded-md border p-1 text-left ${active ? "border-primary ring-2 ring-primary/30" : "border-border"}`}>
              <div className="h-10 w-20 rounded" style={{ background: `hsl(${o.hsl})` }} />
              <div className="mt-1 px-1 text-[10px] text-muted-foreground">{o.name}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
