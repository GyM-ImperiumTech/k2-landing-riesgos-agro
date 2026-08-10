import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Subscriber, Sector } from "@/types/k2";

type Zona = "norte" | "sur" | "centro" | "este" | "oeste";

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

const ZONA_MAP: Record<string, Zona> = {
  // Norte
  tumbes: "norte", piura: "norte", lambayeque: "norte", "la libertad": "norte",
  cajamarca: "norte", ancash: "norte", amazonas: "norte",
  // Sur
  arequipa: "sur", moquegua: "sur", tacna: "sur", puno: "sur",
  cusco: "sur", apurimac: "sur", ayacucho: "sur",
  // Centro
  lima: "centro", callao: "centro", ica: "centro", junin: "centro",
  huancavelica: "centro", pasco: "centro", huanuco: "centro",
  // Este
  loreto: "este", ucayali: "este", "san martin": "este", "madre de dios": "este",
};

const regionToZona = (region: string): Zona | "otro" => ZONA_MAP[norm(region)] ?? "otro";

const zonaLabel: Record<Zona, string> = {
  norte: "Norte", sur: "Sur", centro: "Centro", este: "Este", oeste: "Oeste",
};

type FechaFiltro = "todas" | "hoy" | "ayer" | "semana" | "mes";

const dentroDeFecha = (iso: string | undefined, f: FechaFiltro): boolean => {
  if (f === "todas" || !iso) return true;
  const d = new Date(iso).getTime();
  const now = Date.now();
  const day = 24 * 3600 * 1000;
  if (f === "hoy") return now - d < day;
  if (f === "ayer") return now - d >= day && now - d < 2 * day;
  if (f === "semana") return now - d < 7 * day;
  if (f === "mes") return now - d < 30 * day;
  return true;
};

const SECTORES: { value: string; label: string }[] = [
  { value: "mineria", label: "Minería" },
  { value: "agroindustria", label: "Agroindustria" },
  { value: "logistica", label: "Logística" },
  { value: "retail", label: "Retail" },
  { value: "salud", label: "Salud" },
  { value: "industria", label: "Industria" },
  { value: "otro", label: "Otro" },
];

const sectorLabel = (v: string) =>
  SECTORES.find(s => s.value === v)?.label ?? (v ? v[0].toUpperCase() + v.slice(1) : "—");

const frecuenciaLabel = (f?: string) =>
  f === "diario" ? "Diaria" : f === "semanal" ? "Semanal" : f === "mensual" ? "Mensual" : f === "alertas" ? "Solo alertas" : "—";

const isActivo = (s: Subscriber) =>
  s.estadoSuscripcion ? s.estadoSuscripcion === "activo" : s.activo;

export default function Audiencias() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSubs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    setLoading(false);
    if (error) {
      toast.error("No se pudieron cargar los suscriptores: " + error.message);
      return;
    }
    const mapped: Subscriber[] = (data ?? []).map((r: any) => ({
      id: r.id,
      nombre: r.nombre ?? "",
      cargo: r.cargo ?? "",
      empresa: r.empresa ?? "—",
      email: r.email,
      sector: ((Array.isArray(r.sectores) && r.sectores[0]) || "otro") as Sector,
      region: (Array.isArray(r.regiones) && r.regiones[0]) || "—",
      fechaAlta: r.created_at,
      activo: !!r.activo,
      estadoSuscripcion: r.activo ? "activo" : "pausado",
      sectoresInteres: (r.sectores ?? []) as Sector[],
      regionesInteres: r.regiones ?? [],
    }));
    setSubscribers(mapped);
  };

  useEffect(() => { fetchSubs(); }, []);

  const [empresa, setEmpresa] = useState("todas");
  const [nombre, setNombre] = useState("");
  const [cargo, setCargo] = useState("todos");
  const [sector, setSector] = useState("todos");
  const [zona, setZona] = useState<"todas" | Zona>("todas");
  const [frecuencia, setFrecuencia] = useState("todas");
  const [fecha, setFecha] = useState<FechaFiltro>("todas");

  const empresasList = useMemo(
    () => Array.from(new Set(subscribers.map(s => s.empresa))).sort(),
    [subscribers],
  );
  const cargosList = useMemo(
    () => Array.from(new Set(subscribers.map(s => s.cargo))).sort(),
    [subscribers],
  );

  const filtrados = useMemo(() => subscribers.filter(s => {
    if (empresa !== "todas" && s.empresa !== empresa) return false;
    if (nombre) {
      const q = nombre.toLowerCase();
      const hay = `${s.nombre} ${s.apellido ?? ""} ${s.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (cargo !== "todos" && s.cargo !== cargo) return false;
    if (sector !== "todos" && s.sector !== sector) return false;
    if (zona !== "todas" && regionToZona(s.region) !== zona) return false;
    if (frecuencia !== "todas" && (s.frecuencia ?? "") !== frecuencia) return false;
    if (!dentroDeFecha(s.fechaAlta, fecha)) return false;
    return true;
  }), [subscribers, empresa, nombre, cargo, sector, zona, frecuencia, fecha]);

  const limpiar = () => {
    setEmpresa("todas"); setNombre(""); setCargo("todos"); setSector("todos");
    setZona("todas"); setFrecuencia("todas"); setFecha("todas");
  };

  return (
    <div className="space-y-4 p-3 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold">Audiencias</h1>
        <p className="text-sm text-muted-foreground">Lista única de suscriptores con filtros por empresa, sector, zona, frecuencia y fecha</p>
      </header>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Filtros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-2 md:grid-cols-4">
            <Select value={empresa} onValueChange={setEmpresa}>
              <SelectTrigger><SelectValue placeholder="Empresa" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las empresas</SelectItem>
                {empresasList.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
              </SelectContent>
            </Select>

            <Input placeholder="Nombre del suscriptor…" value={nombre} onChange={(e)=>setNombre(e.target.value)} />

            <Select value={cargo} onValueChange={setCargo}>
              <SelectTrigger><SelectValue placeholder="Cargo" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los cargos</SelectItem>
                {cargosList.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={sector} onValueChange={setSector}>
              <SelectTrigger><SelectValue placeholder="Sector" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los sectores</SelectItem>
                {SECTORES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 md:grid-cols-4">
            <Select value={zona} onValueChange={(v)=>setZona(v as any)}>
              <SelectTrigger><SelectValue placeholder="Zona" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las zonas</SelectItem>
                <SelectItem value="norte">Norte</SelectItem>
                <SelectItem value="sur">Sur</SelectItem>
                <SelectItem value="centro">Centro</SelectItem>
                <SelectItem value="este">Este</SelectItem>
                <SelectItem value="oeste">Oeste</SelectItem>
              </SelectContent>
            </Select>

            <Select value={frecuencia} onValueChange={setFrecuencia}>
              <SelectTrigger><SelectValue placeholder="Frecuencia" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas las frecuencias</SelectItem>
                <SelectItem value="diario">Diaria</SelectItem>
                <SelectItem value="semanal">Semanal</SelectItem>
                <SelectItem value="mensual">Mensual</SelectItem>
              </SelectContent>
            </Select>

            <Select value={fecha} onValueChange={(v)=>setFecha(v as FechaFiltro)}>
              <SelectTrigger><SelectValue placeholder="Fecha de suscripción" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Cualquier fecha</SelectItem>
                <SelectItem value="hoy">Hoy</SelectItem>
                <SelectItem value="ayer">Ayer</SelectItem>
                <SelectItem value="semana">Última semana</SelectItem>
                <SelectItem value="mes">Último mes</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                {filtrados.length} de {subscribers.length} suscriptores
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={fetchSubs} disabled={loading}>
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                </Button>
                <Button variant="outline" size="sm" onClick={limpiar}>Limpiar</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Suscriptores</CardTitle></CardHeader>
        <CardContent>
          <div className="max-h-[640px] overflow-auto rounded-md border">
            <Table>
              <TableHeader className="sticky top-0 bg-background">
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Correo</TableHead>
                  <TableHead>Celular</TableHead>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Sector</TableHead>
                  <TableHead>Región</TableHead>
                  <TableHead>Zona</TableHead>
                  <TableHead>Frecuencia</TableHead>
                  <TableHead>Fecha de suscripción</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtrados.map(s => {
                  const z = regionToZona(s.region);
                  const activo = isActivo(s);
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium whitespace-nowrap">{s.nombre}{s.apellido ? ` ${s.apellido}` : ""}</TableCell>
                      <TableCell className="text-xs">{s.email}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{s.celular ?? "—"}</TableCell>
                      <TableCell className="text-sm">{s.empresa}</TableCell>
                      <TableCell className="text-sm">{s.cargo}</TableCell>
                      <TableCell className="text-sm">{sectorLabel(s.sector)}</TableCell>
                      <TableCell className="text-sm">{s.region}</TableCell>
                      <TableCell className="text-sm">{z === "otro" ? "—" : zonaLabel[z as Zona]}</TableCell>
                      <TableCell className="text-sm">{frecuenciaLabel(s.frecuencia)}</TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{s.fechaAlta ? new Date(s.fechaAlta).toLocaleDateString("es-PE") : "—"}</TableCell>
                      <TableCell>
                        {activo
                          ? <Badge variant="secondary" className="bg-success/10 text-success">Activo</Badge>
                          : <Badge variant="secondary" className="bg-muted text-muted-foreground">Inactivo</Badge>}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtrados.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} className="py-10 text-center text-sm text-muted-foreground">
                      No hay suscriptores que coincidan con los filtros seleccionados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
