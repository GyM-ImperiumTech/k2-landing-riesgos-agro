import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getZonaByUbicacion, ZONA_LABEL } from "@/data/prospectosMineria";
import { CornerBrackets } from "@/components/k2/CornerBrackets";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

export default function SuscribirseMineria() {
  const [nombre, setNombre] = useState("");
  const [cargo, setCargo] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [email, setEmail] = useState("");
  const [celular, setCelular] = useState("");
  const [ubicacion, setUbicacion] = useState("");
  const [loading, setLoading] = useState(false);
  const [zonaAsignada, setZonaAsignada] = useState<ReturnType<typeof getZonaByUbicacion> | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || !ubicacion.trim()) {
      toast.error("Nombre, correo y ubicación de la operación son obligatorios");
      return;
    }
    const zona = getZonaByUbicacion(ubicacion);
    setLoading(true);
    const { error } = await supabase.from("subscribers").insert({
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      empresa: empresa.trim() || null,
      cargo: cargo.trim() || null,
      celular: celular.trim() || null,
      zona,
      sectores: ["mineria"],
      regiones: [ubicacion.trim()],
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
    setZonaAsignada(zona);
  }

  if (zonaAsignada) {
    return (
      <div className="k2-landing min-h-screen flex items-center justify-center p-6 bg-background">
        <Card className="k2-tech-card max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 text-primary mx-auto" />
            <h1 className="text-2xl font-semibold">¡Registro recibido!</h1>
            <p className="text-sm text-muted-foreground">
              Vas a empezar a recibir en <strong>{email}</strong> el reporte de riesgo de la{" "}
              <strong>{ZONA_LABEL[zonaAsignada]}</strong>, correspondiente a la ubicación de tu operación minera.
            </p>
            <a href="https://www.k2.com.pe" target="_blank" rel="noreferrer" className="text-sm text-primary underline block">
              Conocer más de K2
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="k2-landing relative min-h-screen bg-background">
      <CornerBrackets corner="top-right" />
      <CornerBrackets corner="bottom-left" />

      <header className="relative bg-background-elev text-foreground">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-6 py-7">
          <img src={k2LogoAsset.url} alt="K2" className="h-12 w-auto md:h-14" />
          <div>
            <span className="eyebrow">Inteligencia de riesgo · Sector minero</span>
            <div className="mt-1.5 text-lg font-semibold text-white">K2 · Reporte de Riesgo Minero</div>
          </div>
        </div>
        <div className="cyan-divider" />
      </header>

      <main className="max-w-2xl mx-auto p-6 md:p-10">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Boletín de riesgo minero por zona</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Contanos dónde está tu operación y vas a recibir el reporte de riesgo de tu zona (norte, centro o sur).
          </p>
        </div>

        <Card className="k2-tech-card">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input id="nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cargo">Cargo</Label>
                  <Input id="cargo" value={cargo} onChange={(e) => setCargo(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="empresa">Empresa</Label>
                  <Input id="empresa" value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Correo *</Label>
                  <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="celular">Celular</Label>
                  <Input id="celular" value={celular} onChange={(e) => setCelular(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ubicacion">Provincia o departamento de la operación minera *</Label>
                  <Input
                    id="ubicacion"
                    required
                    placeholder="Ej: Cajamarca"
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                  />
                </div>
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
