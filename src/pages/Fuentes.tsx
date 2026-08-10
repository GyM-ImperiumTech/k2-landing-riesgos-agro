import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Play, RefreshCw, Pencil, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useK2 } from "@/store/k2Store";

type SourceRow = {
  id: string;
  nombre: string;
  url: string;
  metodo: string;
  activa: boolean;
  ultima_lectura: string | null;
  tipo?: string | null;
};

type Counts = { raw24: number; ev24: number };

function fmt(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-PE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export default function Fuentes() {
  const user = useK2((s) => s.currentUser);
  const isAdmin = user?.rol === "admin";

  const [sources, setSources] = useState<SourceRow[]>([]);
  const [counts, setCounts] = useState<Record<string, Counts>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [ingesting, setIngesting] = useState(false);
  const [dialog, setDialog] = useState<{ open: boolean; row: Partial<SourceRow> | null }>({ open: false, row: null });

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("sources")
      .select("id, nombre, url, metodo, activa, ultima_lectura, tipo")
      .order("nombre");
    if (error) {
      toast({ title: "No se pudieron cargar las fuentes", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    setSources((data ?? []) as SourceRow[]);

    // Counts per source in the last 24h
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const [{ data: rn }, { data: ev }] = await Promise.all([
      supabase.from("raw_news").select("source_id").gte("created_at", since),
      supabase
        .from("raw_news")
        .select("source_id, events!inner(id)")
        .gte("created_at", since),
    ]);
    const c: Record<string, Counts> = {};
    (rn ?? []).forEach((r: any) => {
      const k = r.source_id as string;
      c[k] = c[k] ?? { raw24: 0, ev24: 0 };
      c[k].raw24++;
    });
    (ev ?? []).forEach((r: any) => {
      const k = r.source_id as string;
      c[k] = c[k] ?? { raw24: 0, ev24: 0 };
      c[k].ev24++;
    });
    setCounts(c);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const totalRaw = useMemo(() => Object.values(counts).reduce((a, b) => a + b.raw24, 0), [counts]);
  const totalEv = useMemo(() => Object.values(counts).reduce((a, b) => a + b.ev24, 0), [counts]);
  const activas = sources.filter((s) => s.activa).length;

  const toggleActiva = async (row: SourceRow, activa: boolean) => {
    setBusyId(row.id);
    const { error } = await supabase.from("sources").update({ activa }).eq("id", row.id);
    setBusyId(null);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    setSources((prev) => prev.map((s) => (s.id === row.id ? { ...s, activa } : s)));
    toast({ title: activa ? "Fuente activada" : "Fuente pausada" });
  };

  const probar = async (row: SourceRow) => {
    setBusyId(row.id);
    const { data, error } = await supabase.functions.invoke("ingest-sources", { body: { source_id: row.id } });
    setBusyId(null);
    if (error) return toast({ title: "Error ejecutando ingesta", description: error.message, variant: "destructive" });
    toast({
      title: `Ingesta ejecutada: ${row.nombre}`,
      description: `${data?.inserted ?? 0} nuevas · ${data?.skipped ?? 0} duplicadas`,
    });
    load();
  };

  const ingestAll = async () => {
    setIngesting(true);
    const { data, error } = await supabase.functions.invoke("ingest-sources", { body: {} });
    setIngesting(false);
    if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    toast({ title: "Ingesta completa", description: `${data?.inserted ?? 0} nuevas noticias detectadas` });
    load();
  };

  const guardar = async () => {
    const r = dialog.row;
    if (!r?.nombre || !r?.url || !r?.metodo) {
      return toast({ title: "Faltan campos", description: "Nombre, URL y método son obligatorios", variant: "destructive" });
    }
    const payload = {
      nombre: r.nombre,
      url: r.url,
      metodo: r.metodo as "rss" | "scrape" | "manual",
      activa: r.activa ?? true,
      tipo: r.tipo ?? "oficial",
    };
    if (r.id) {
      const { error } = await supabase.from("sources").update(payload).eq("id", r.id);
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      const { error } = await supabase.from("sources").insert(payload);
      if (error) return toast({ title: "Error", description: error.message, variant: "destructive" });
    }
    setDialog({ open: false, row: null });
    toast({ title: "Fuente guardada" });
    load();
  };

  return (
    <div className="space-y-4 p-3 sm:p-6">
      <header className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Fuentes y monitoreo</h1>
          <p className="text-sm text-muted-foreground">
            Fuentes conectadas al scrapeo automático (cada 2 horas). {activas} activas · {totalRaw} noticias captadas / {totalEv} publicadas en 24h.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refrescar
          </Button>
          {isAdmin && (
            <>
              <Button variant="outline" onClick={ingestAll} disabled={ingesting}>
                <Play className={`h-4 w-4 ${ingesting ? "animate-pulse" : ""}`} /> Ejecutar ingesta ahora
              </Button>
              <Button onClick={() => setDialog({ open: true, row: { metodo: "rss", activa: true, tipo: "oficial" } })}>
                <Plus className="h-4 w-4" /> Agregar fuente
              </Button>
            </>
          )}
        </div>
      </header>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Fuentes registradas</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fuente</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Últ. lectura</TableHead>
                <TableHead className="text-right">24h: crudas / publicadas</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">Cargando…</TableCell></TableRow>
              )}
              {!loading && sources.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                  No hay fuentes registradas.
                </TableCell></TableRow>
              )}
              {sources.map((s) => {
                const c = counts[s.id] ?? { raw24: 0, ev24: 0 };
                return (
                  <TableRow key={s.id}>
                    <TableCell>
                      <div className="font-medium">{s.nombre}</div>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-muted-foreground hover:text-primary inline-flex items-center gap-1 break-all">
                        <ExternalLink className="h-3 w-3 shrink-0" /> {s.url}
                      </a>
                    </TableCell>
                    <TableCell className="text-xs uppercase">{s.metodo}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch checked={s.activa} disabled={!isAdmin || busyId === s.id} onCheckedChange={(v) => toggleActiva(s, v)} />
                        <Badge variant={s.activa ? "default" : "secondary"} className="text-[10px]">
                          {s.activa ? "Activa" : "Pausada"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground whitespace-nowrap">{fmt(s.ultima_lectura)}</TableCell>
                    <TableCell className="text-right text-sm">{c.raw24} / <span className="text-primary font-medium">{c.ev24}</span></TableCell>
                    <TableCell className="text-right space-x-1">
                      {isAdmin && (
                        <>
                          <Button size="sm" variant="outline" disabled={busyId === s.id} onClick={() => probar(s)}>
                            <Play className="h-3.5 w-3.5" /> Probar
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setDialog({ open: true, row: s })}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="text-[11px] text-muted-foreground">
        Se descartan automáticamente noticias con antigüedad mayor a 72 horas y las que no cumplen los criterios sectoriales K2.
      </p>

      <Dialog open={dialog.open} onOpenChange={(o) => setDialog({ open: o, row: o ? dialog.row : null })}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{dialog.row?.id ? "Editar fuente" : "Nueva fuente"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Nombre</Label>
              <Input value={dialog.row?.nombre ?? ""} onChange={(e) => setDialog({ ...dialog, row: { ...dialog.row, nombre: e.target.value } })} placeholder="Ej. Andina - Economía" />
            </div>
            <div>
              <Label>URL (RSS o página a scrapear)</Label>
              <Input value={dialog.row?.url ?? ""} onChange={(e) => setDialog({ ...dialog, row: { ...dialog.row, url: e.target.value } })} placeholder="https://..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Método</Label>
                <Select value={dialog.row?.metodo ?? "rss"} onValueChange={(v) => setDialog({ ...dialog, row: { ...dialog.row, metodo: v } })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rss">RSS</SelectItem>
                    <SelectItem value="scrape">Scrape (Firecrawl)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tipo</Label>
                <Select value={dialog.row?.tipo ?? "oficial"} onValueChange={(v) => setDialog({ ...dialog, row: { ...dialog.row, tipo: v } })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="oficial">Oficial</SelectItem>
                    <SelectItem value="especializada">Especializada</SelectItem>
                    <SelectItem value="contraste">Contraste</SelectItem>
                    <SelectItem value="contexto">Contexto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={dialog.row?.activa ?? true} onCheckedChange={(v) => setDialog({ ...dialog, row: { ...dialog.row, activa: v } })} />
              <Label>Activa</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog({ open: false, row: null })}>Cancelar</Button>
            <Button onClick={guardar}>Guardar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
