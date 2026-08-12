import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

// El enlace del correo de recuperación abre esta página con una sesión de
// recuperación ya activa (Supabase la crea a partir del token del link).
// El usuario elige su propia contraseña nueva; en ningún momento la vemos
// ni la manejamos nosotros.
export default function RestablecerPassword() {
  const nav = useNavigate();
  const [sesionLista, setSesionLista] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSesionLista(!!session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setSesionLista(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (password !== confirmar) {
      toast.error("Las contraseñas no coinciden");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setListo(true);
  }

  return (
    <div className="k2-landing flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="k2-tech-card w-full max-w-md">
        <CardContent className="space-y-5 p-8">
          <img src={k2LogoAsset.url} alt="K2" className="h-10 w-auto" />

          {listo ? (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
              <h1 className="text-xl font-semibold">Contraseña actualizada</h1>
              <p className="text-sm text-muted-foreground">Ya podés ingresar con tu nueva contraseña.</p>
              <Button className="w-full" onClick={() => nav("/login")}>Ir a iniciar sesión</Button>
            </div>
          ) : !sesionLista ? (
            <p className="text-sm text-muted-foreground">
              Este enlace no es válido o ya expiró. Volvé a solicitar la recuperación desde{" "}
              <button onClick={() => nav("/login")} className="text-primary underline">la pantalla de ingreso</button>.
            </p>
          ) : (
            <>
              <div>
                <h1 className="text-xl font-semibold">Elegí tu nueva contraseña</h1>
                <p className="mt-1 text-sm text-muted-foreground">Mínimo 8 caracteres.</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="password">Contraseña nueva</Label>
                  <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmar">Confirmar contraseña</Label>
                  <Input id="confirmar" type="password" required minLength={8} value={confirmar} onChange={(e) => setConfirmar(e.target.value)} autoComplete="new-password" />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar contraseña"}
                </Button>
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
