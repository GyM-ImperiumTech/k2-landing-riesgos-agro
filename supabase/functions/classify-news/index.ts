// Classify pending raw_news via Google Gemini API (directo) e inserta en public.events.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";
import { geminiJson } from "../_shared/gemini.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const MAX_AGE_HOURS = 72;


const CLASSIFICATION_SCHEMA = {
  type: "object",
  properties: {
    prioridad: { type: "string", enum: ["P1", "P2", "P3", "P4"] },
    tipo_evento: { type: "string" },
    region: { type: "string" },
    corredores: { type: "array", items: { type: "string" } },
    zonas: { type: "array", items: { type: "string" } },
    sectores_expuestos: { type: "array", items: { type: "string" } },
    resumen: { type: "string" },
    impacto_transversal: { type: "string" },
    analisis: {
      type: "object",
      properties: {
        que_ocurrio: { type: "string" },
        acciones_inmediatas: { type: "array", items: { type: "string" } },
        acciones_preventivas: { type: "array", items: { type: "string" } },
        monitorear: { type: "array", items: { type: "string" } },
      },
      required: ["que_ocurrio", "acciones_inmediatas", "acciones_preventivas", "monitorear"],
      additionalProperties: false,
    },
    confirmado: { type: "boolean" },
    horizonte_dias: { type: ["integer", "null"] },
    vinculo_sectorial: { type: "string" },
    descartar: { type: "boolean" },
    motivo: { type: "string" },
  },
  required: [
    "prioridad", "tipo_evento", "region", "corredores", "zonas", "sectores_expuestos",
    "resumen", "impacto_transversal", "analisis",
    "confirmado", "horizonte_dias", "vinculo_sectorial",
    "descartar", "motivo",
  ],
  additionalProperties: false,
};

async function classify(systemPrompt: string, model: string, item: { titulo: string; contenido: string | null; url: string | null }) {
  const userPrompt = `Título: ${item.titulo}\nURL: ${item.url ?? "-"}\nContenido:\n${item.contenido ?? "(sin contenido)"}`;
  return await geminiJson({
    model,
    systemPrompt,
    userPrompt,
    schema: CLASSIFICATION_SCHEMA,
  });
}


function normalizeTitle(t: string): string {
  return t.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const limit = Number(body?.limit ?? 10);

    const { data: prompt } = await sb.from("ai_prompts").select("*").eq("key", "classify_news").maybeSingle();
    if (!prompt) throw new Error("Prompt 'classify_news' no configurado");

    const { data: pending, error } = await sb
      .from("raw_news").select("*").eq("estado", "pendiente_clasificacion")
      .order("created_at", { ascending: true }).limit(limit);
    if (error) throw error;

    let classified = 0, discarded = 0, failed = 0, outOfWindow = 0;
    const cutoff = Date.now() - MAX_AGE_HOURS * 3600 * 1000;

    for (const rn of pending ?? []) {
      try {
        // Filtro temporal: descartar sin llamar al modelo si la noticia es vieja.
        if (rn.publicado_en) {
          const t = new Date(rn.publicado_en).getTime();
          if (!isNaN(t) && t < cutoff) {
            await sb.from("raw_news").update({
              estado: "descartado",
              motivo_descartado: "Fuera de ventana (>72h)",
            }).eq("id", rn.id);
            outOfWindow++;
            continue;
          }
        }

        const result = await classify(prompt.system_prompt, prompt.model, {
          titulo: rn.titulo, contenido: rn.raw_content, url: rn.url,
        });

        if (result.descartar) {
          await sb.from("raw_news").update({ estado: "descartado", motivo_descartado: result.motivo }).eq("id", rn.id);
          discarded++;
          continue;
        }

        const analisisConMeta = {
          ...(result.analisis ?? {}),
          confirmado: result.confirmado,
          horizonte_dias: result.horizonte_dias,
          vinculo_sectorial: result.vinculo_sectorial,
          motivo_clasificacion: result.motivo,
        };

        // Dedup: buscar evento reciente (7d) con mismo título normalizado o misma URL fuente
        const tituloNorm = normalizeTitle(rn.titulo);
        const since7d = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
        const { data: recent } = await sb
          .from("events")
          .select("id, titulo, fuentes")
          .neq("estado", "archivado")
          .gte("fecha_evento", since7d)
          .limit(200);

        const dup = (recent ?? []).find((ev: any) => {
          if (normalizeTitle(ev.titulo ?? "") === tituloNorm) return true;
          const fs = Array.isArray(ev.fuentes) ? ev.fuentes : [];
          return fs.some((f: any) => f?.url && rn.url && f.url === rn.url);
        });

        if (dup) {
          const fs = Array.isArray((dup as any).fuentes) ? (dup as any).fuentes : [];
          const yaEsta = fs.some((f: any) => f?.url === rn.url);
          const nuevasFuentes = yaEsta ? fs : [...fs, { url: rn.url, publicado: rn.publicado_en }];
          await sb.from("events").update({ fuentes: nuevasFuentes, updated_at: new Date().toISOString() }).eq("id", (dup as any).id);
          await sb.from("raw_news").update({ estado: "clasificado" }).eq("id", rn.id);
          discarded++;
          continue;
        }

        const { error: evErr } = await sb.from("events").insert({
          raw_news_id: rn.id,
          titulo: rn.titulo,
          resumen: result.resumen,
          prioridad: result.prioridad,
          tipo_evento: result.tipo_evento,
          region: result.region,
          corredores: result.corredores ?? [],
          zonas: result.zonas ?? [],
          sectores_expuestos: result.sectores_expuestos ?? [],
          impacto_transversal: result.impacto_transversal,
          analisis: analisisConMeta,
          fuentes: [{ url: rn.url, publicado: rn.publicado_en }],
          fecha_evento: rn.publicado_en ?? new Date().toISOString(),
        });
        if (evErr) throw evErr;

        await sb.from("raw_news").update({ estado: "clasificado" }).eq("id", rn.id);
        classified++;
      } catch (e) {
        console.error(`Error clasificando ${rn.id}:`, e);
        await sb.from("raw_news").update({ estado: "error", motivo_descartado: String(e).slice(0, 500) }).eq("id", rn.id);
        failed++;
      }
    }

    return new Response(JSON.stringify({ ok: true, classified, discarded, failed, out_of_window: outOfWindow, procesados: pending?.length ?? 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("classify-news error:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
