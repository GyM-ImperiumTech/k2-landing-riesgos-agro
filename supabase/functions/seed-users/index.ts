// Crea (una sola vez) las cuentas admin/gerencia si todavia no existen.
// A diferencia de la version anterior:
//  - Ya NO hay contrasenas en texto plano en el codigo: si el usuario ya
//    existe, esta funcion NO le toca la contrasena (antes la reescribia en
//    cada llamada a un valor fijo documentado aqui mismo, que quedaba
//    expuesto en git). Si es nuevo, se genera una contrasena aleatoria que
//    se devuelve UNA sola vez en la respuesta -- no se guarda en ningun lado.
//  - Requiere un secreto compartido (header x-seed-secret) para poder
//    invocarse. Antes cualquiera con la clave publica (anon key, que viaja
//    en el bundle del navegador) podia llamar este endpoint sin restriccion.
//
// Variable de entorno requerida: SEED_USERS_SECRET (configurarla en
// Supabase > Edge Functions > Secrets antes de desplegar esta version).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-seed-secret",
};

const SEEDS = [
  { email: "admin@k2.pe", nombre: "Administrador K2", role: "admin" as const },
  { email: "gerencia@k2.pe", nombre: "Gerencia K2", role: "gerencia" as const },
];

function randomPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, "").slice(0, 20) + "!A1";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const expectedSecret = Deno.env.get("SEED_USERS_SECRET");
  const providedSecret = req.headers.get("x-seed-secret");
  if (!expectedSecret || providedSecret !== expectedSecret) {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const results: Array<Record<string, unknown>> = [];
  const { data: list } = await supabase.auth.admin.listUsers();

  for (const s of SEEDS) {
    let user = list?.users.find((u) => u.email?.toLowerCase() === s.email.toLowerCase());

    if (!user) {
      const password = randomPassword();
      const { data: created, error } = await supabase.auth.admin.createUser({
        email: s.email,
        password,
        email_confirm: true,
        user_metadata: { nombre: s.nombre },
      });
      if (error) {
        results.push({ email: s.email, action: "create", error: error.message });
        continue;
      }
      user = created.user!;
      // La contrasena solo aparece aqui, en esta respuesta, una sola vez.
      results.push({ email: s.email, role: s.role, id: user.id, action: "created", password });
    } else {
      results.push({ email: s.email, role: s.role, id: user.id, action: "already_exists" });
    }

    await supabase.from("user_roles").upsert(
      { user_id: user.id, role: s.role },
      { onConflict: "user_id,role" },
    );
    await supabase.from("user_roles")
      .delete()
      .eq("user_id", user.id)
      .eq("role", "suscriptor");
    await supabase.from("profiles").upsert(
      { id: user.id, email: s.email, nombre: s.nombre },
      { onConflict: "id" },
    );
  }

  return new Response(JSON.stringify({ ok: true, results }, null, 2), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
