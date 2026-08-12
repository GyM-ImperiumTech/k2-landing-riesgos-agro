import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useK2 } from "@/store/k2Store";
import { toast } from "sonner";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

export default function Login() {
  const setCurrentUser = useK2((s) => s.setCurrentUser);
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [modoRecuperar, setModoRecuperar] = useState(false);
  const [recuperarLoading, setRecuperarLoading] = useState(false);
  const [recuperarEnviado, setRecuperarEnviado] = useState(false);

  useEffect(() => {
    // If already signed in, hydrate role and redirect
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      await hydrateAndRedirect(session.user.id, session.user.email ?? "");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function hydrateAndRedirect(userId: string, userEmail: string) {
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .order("role", { ascending: true })
      .maybeSingle();
    const { data: profile } = await supabase
      .from("profiles")
      .select("nombre")
      .eq("id", userId)
      .maybeSingle();
    const rol = (roleRow?.role ?? "suscriptor") as "admin" | "gerencia" | "suscriptor";
    setCurrentUser({
      id: userId,
      email: userEmail,
      nombre: profile?.nombre ?? userEmail.split("@")[0],
      rol,
    });
    nav(rol === "gerencia" ? "/aprobaciones" : "/inicio");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error || !data.user) {
      toast.error(error?.message ?? "No se pudo iniciar sesión");
      return;
    }
    toast.success("Sesión iniciada");
    await hydrateAndRedirect(data.user.id, data.user.email ?? email);
  }

  async function handleRecuperar(e: React.FormEvent) {
    e.preventDefault();
    setRecuperarLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/restablecer-password`,
    });
    setRecuperarLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRecuperarEnviado(true);
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="hidden bg-sidebar p-10 md:flex md:flex-col md:justify-between text-sidebar-foreground">
        <div className="flex items-center gap-3">
          <img src={k2LogoAsset.url} alt="K2" className="h-16 w-auto md:h-20" />
        </div>
        <div className="space-y-4">
          <h2 className="text-3xl font-semibold leading-tight text-white">
            Información relevante. Riesgos priorizados. Recomendaciones accionables.
          </h2>
          <p className="text-sidebar-foreground/80 max-w-md">
            Centro de inteligencia para Marketing, Gerencia y Operaciones. Monitoreo, clasificación y distribución segmentada de inteligencia de riesgo sectorial.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-sidebar-foreground">
          <AlertTriangle className="h-4 w-4 text-accent" />
          Acceso restringido — solo personal autorizado K2.
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl font-semibold">{modoRecuperar ? "Recuperar acceso" : "Ingresar a K2"}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {modoRecuperar
                ? "Te enviamos un enlace a tu correo para elegir una contraseña nueva."
                : "Ingresá con tu correo institucional."}
            </p>
          </div>

          {modoRecuperar ? (
            <Card>
              <CardContent className="p-5">
                {recuperarEnviado ? (
                  <p className="text-sm text-muted-foreground">
                    Si <strong>{email}</strong> tiene una cuenta registrada, vas a recibir un correo con el enlace para restablecer tu contraseña en los próximos minutos.
                  </p>
                ) : (
                  <form onSubmit={handleRecuperar} className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="email-recuperar">Correo</Label>
                      <Input id="email-recuperar" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@empresa.com" autoComplete="email" />
                    </div>
                    <Button type="submit" className="w-full" disabled={recuperarLoading}>
                      {recuperarLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar enlace de recuperación"}
                    </Button>
                  </form>
                )}
                <button
                  type="button"
                  onClick={() => { setModoRecuperar(false); setRecuperarEnviado(false); }}
                  className="mt-4 text-xs text-primary underline"
                >
                  Volver a iniciar sesión
                </button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-5">
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Correo</Label>
                    <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@empresa.com" autoComplete="email" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Contraseña</Label>
                      <button type="button" onClick={() => setModoRecuperar(true)} className="text-xs text-primary underline">
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Entrar"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="text-xs text-muted-foreground">
            ¿Sos suscriptor externo?{" "}
            <Link to="/suscribirse" className="underline text-primary">
              Registrate para recibir los reportes
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
