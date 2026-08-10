import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { Save, Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { tipoEntregaLabel } from "@/lib/labels";

type Block = { id: string; orden: number; visible: boolean; tipo: string; titulo: string; contenido: string };
type Template = { id: string; tipo: string; nombre: string; descripcion: string | null; bloques: Block[] };

const TIPOS = ["alerta", "radar", "semanal", "mensual"] as const;

export default function Plantillas() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<string>("alerta");

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("deliverable_templates").select("*").order("tipo");
    if (error) toast({ title: "Error cargando plantillas", description: error.message, variant: "destructive" });
    setTemplates((data ?? []) as unknown as Template[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const current = templates.find(t => t.tipo === tab);
  const updateCurrent = (patch: Partial<Template>) => {
    setTemplates(ts => ts.map(t => t.tipo === tab ? { ...t, ...patch } : t));
  };

  const save = async () => {
    if (!current) return;
    const { error } = await supabase.from("deliverable_templates")
      .update({ nombre: current.nombre, descripcion: current.descripcion, bloques: current.bloques as any })
      .eq("id", current.id);
    if (error) toast({ title: "Error al guardar", description: error.message, variant: "destructive" });
    else toast({ title: "Plantilla guardada" });
  };

  const addBlock = () => {
    if (!current) return;
    const nuevo: Block = { id: `b_${Date.now()}`, orden: current.bloques.length + 1, visible: true, tipo: "texto", titulo: "Nuevo bloque", contenido: "" };
    updateCurrent({ bloques: [...current.bloques, nuevo] });
  };
  const updateBlock = (i: number, patch: Partial<Block>) => {
    if (!current) return;
    updateCurrent({ bloques: current.bloques.map((b, idx) => idx === i ? { ...b, ...patch } : b) });
  };
  const removeBlock = (i: number) => {
    if (!current) return;
    updateCurrent({ bloques: current.bloques.filter((_, idx) => idx !== i).map((b, idx) => ({ ...b, orden: idx + 1 })) });
  };
  const move = (i: number, dir: -1 | 1) => {
    if (!current) return;
    const j = i + dir;
    if (j < 0 || j >= current.bloques.length) return;
    const arr = [...current.bloques];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    updateCurrent({ bloques: arr.map((b, idx) => ({ ...b, orden: idx + 1 })) });
  };

  return (
    <div className="space-y-4 p-3 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold">Plantillas de entregables</h1>
        <p className="text-sm text-muted-foreground">Edita el nombre, descripción y bloques por defecto de cada formato.</p>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {TIPOS.map(t => <TabsTrigger key={t} value={t}>{tipoEntregaLabel[t]}</TabsTrigger>)}
        </TabsList>

        {TIPOS.map(t => (
          <TabsContent key={t} value={t} className="space-y-4 mt-4">
            {loading && <p className="text-sm text-muted-foreground">Cargando…</p>}
            {!loading && !current && <p className="text-sm text-muted-foreground">Plantilla no encontrada.</p>}
            {!loading && current && current.tipo === t && (
              <>
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <div className="space-y-1">
                      <label className="k2-section-title">Nombre</label>
                      <Input value={current.nombre} onChange={(e) => updateCurrent({ nombre: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <label className="k2-section-title">Descripción</label>
                      <Textarea rows={2} value={current.descripcion ?? ""} onChange={(e) => updateCurrent({ descripcion: e.target.value })} />
                    </div>
                  </CardContent>
                </Card>

                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Bloques ({current.bloques.length})</h2>
                  <Button size="sm" variant="outline" onClick={addBlock}><Plus className="h-4 w-4" /> Agregar bloque</Button>
                </div>

                <div className="space-y-3">
                  {current.bloques.map((b, i) => (
                    <Card key={b.id}>
                      <CardContent className="p-3 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground w-6">#{i + 1}</span>
                          <Input className="flex-1 min-w-40" value={b.titulo} onChange={(e) => updateBlock(i, { titulo: e.target.value })} placeholder="Título del bloque" />
                          <Input className="w-40" value={b.tipo} onChange={(e) => updateBlock(i, { tipo: e.target.value })} placeholder="tipo (portada, evento…)" />
                          <div className="flex items-center gap-1 text-xs">
                            <Switch checked={b.visible} onCheckedChange={(v) => updateBlock(i, { visible: v })} />
                            <span className="text-muted-foreground">Visible</span>
                          </div>
                          <Button size="icon" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => move(i, 1)} disabled={i === current.bloques.length - 1}><ArrowDown className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" onClick={() => removeBlock(i)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                        <Textarea rows={2} value={b.contenido} onChange={(e) => updateBlock(i, { contenido: e.target.value })} placeholder="Contenido por defecto" />
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="sticky bottom-2">
                  <Button onClick={save}><Save className="h-4 w-4" /> Guardar plantilla</Button>
                </div>
              </>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
