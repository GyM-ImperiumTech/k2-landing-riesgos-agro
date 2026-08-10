// Seeds two accounts (admin + gerencia) with fixed credentials.
// Idempotent: safe to call multiple times.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SEEDS = [
  {
    email: "admin@k2.pe",
    password: "K2Admin2026!",
    nombre: "Administrador K2",
    role: "admin" as const,
  },
  {
    email: "gerencia@k2.pe",
    password: "K2Gerencia2026!",
    nombre: "Gerencia K2",
    role: "gerencia" as const,
  },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const results: Array<Record<string, unknown>> = [];

  for (const s of SEEDS) {
    // Find existing user by email
    const { data: list } = await supabase.auth.admin.listUsers();
    let user = list?.users.find((u) => u.email?.toLowerCase() === s.email.toLowerCase());

    if (!user) {
      const { data: created, error } = await supabase.auth.admin.createUser({
        email: s.email,
        password: s.password,
        email_confirm: true,
        user_metadata: { nombre: s.nombre },
      });
      if (error) {
        results.push({ email: s.email, action: "create", error: error.message });
        continue;
      }
      user = created.user!;
    } else {
      // Ensure the password matches the documented one
      await supabase.auth.admin.updateUserById(user.id, {
        password: s.password,
        email_confirm: true,
        user_metadata: { nombre: s.nombre },
      });
    }

    // Ensure the requested role exists (upsert)
    await supabase.from("user_roles").upsert(
      { user_id: user.id, role: s.role },
      { onConflict: "user_id,role" },
    );
    // Remove default 'suscriptor' role that the signup trigger auto-adds
    await supabase.from("user_roles")
      .delete()
      .eq("user_id", user.id)
      .eq("role", "suscriptor");

    // Ensure profile has the right name
    await supabase.from("profiles").upsert(
      { id: user.id, email: s.email, nombre: s.nombre },
      { onConflict: "id" },
    );

    results.push({ email: s.email, role: s.role, id: user.id, action: "ok" });
  }

  return new Response(JSON.stringify({ ok: true, results }, null, 2), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
