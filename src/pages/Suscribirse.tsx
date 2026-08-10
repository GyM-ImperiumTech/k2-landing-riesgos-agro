import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

const SECTORES = [
  { id: "logistica", label: "Logística" },
  { id: "agroindustria", label: "Agroindustria" },
  { id: "mineria", label: "Minería" },
  { id: "energia", label: "Energía" },
  { id: "retail", label: "Retail" },
  { id: "financiero", label: "Financiero" },
  { id: "salud", label: "Salud" },
  { id: "construccion", label: "Construcción" },
];

const REGIONES = [
  "Lima", "Callao", "La Libertad", "Arequipa", "Piura",
  "Ica", "Junín", "Cusco", "Áncash", "Cajamarca",
  "Loreto", "Ucayali", "Nacional",
];

export default function Suscribirse() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [cargo, setCargo] = useState("");
  const [sectores, setSectores] = useState<string[]>([]);
  const [regiones, setRegiones] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const toggle = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) {
      toast.error("Nombre y correo son obligatorios");
      return;
    }
    if (sectores.length === 0) {
      toast.error("Elegí al menos un sector de interés");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("subscribers").insert({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      empresa: empresa.trim() || null,
      cargo: cargo.trim() || null,
      sectores,
      regiones,
      activo: true,
    });
    setLoading(false);
    if (error) {
      if (error.code === "23505") {
        toast.error("Ese correo ya está registrado");
      } else {
        toast.error(error.message);
      }
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-muted/30">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-primary mx-auto" />
            <h1 className="text-2xl font-semibold">¡Registro recibido!</h1>
            <p className="text-sm text-muted-foreground">
              Vas a empezar a recibir los reportes de K2 en <strong>{email}</strong> según los sectores y regiones que elegiste.
            </p>
            <Link to="/login" className="text-sm text-primary underline block">Volver al inicio</Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="bg-sidebar text-sidebar-foreground py-6 px-6">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto" />
          <div>
            <div className="font-semibold text-white">K2 · Reporte de Riesgo</div>
            <div className="text-xs text-sidebar-foreground/70">Inteligencia operativa para tu sector</div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6 md:p-10">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-semibold">Suscribite a los reportes de K2</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Completá el formulario y vas a recibir alertas, radares diarios y resúmenes semanales según tu sector y región.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input id="nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Correo *</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="empresa">Empresa</Label>
                  <Input id="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cargo">Cargo</Label>
                  <Input id="cargo" value={cargo} onChange={(e) => setCargo(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Sectores de interés *</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {SECTORES.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <Checkbox
                        checked={sectores.includes(s.id)}
                        onCheckedChange={() => toggle(sectores, setSectores, s.id)}
                      />
                      {s.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Regiones de interés</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {REGIONES.map((r) => (
                    <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                      <Checkbox
                        checked={regiones.includes(r)}
                        onCheckedChange={() => toggle(regiones, setRegiones, r)}
                      />
                      {r}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">Si no seleccionás ninguna, recibirás alertas de cobertura nacional.</p>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Suscribirme"}
              </Button>

              <p className="text-[11px] text-muted-foreground text-center">
                Al registrarte aceptás recibir comunicaciones de K2. Podés darte de baja en cualquier momento.
              </p>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
