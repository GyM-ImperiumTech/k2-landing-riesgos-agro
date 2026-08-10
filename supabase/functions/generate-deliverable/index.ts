// Generate a deliverable from classified events usando Google Gemini API directo.
// Body: { tipo: "alerta"|"radar"|"semanal"|"mensual" }
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";
import { geminiJson } from "../_shared/gemini.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;


type Tipo = "alerta" | "radar" | "semanal" | "mensual";

const TIPO_LABELS: Record<Tipo, string> = {
  alerta: "Alerta K2",
  radar: "Reporte Diario",
  semanal: "Reporte Semanal",
  mensual: "Reporte Mensual",
};

function rangoParaTipo(tipo: Tipo): { desde: string; hasta: string } {
  const hasta = new Date();
  const desde = new Date();
  if (tipo === "alerta") desde.setHours(desde.getHours() - 6);
  else if (tipo === "radar") desde.setDate(desde.getDate() - 1);
  else if (tipo === "semanal") desde.setDate(desde.getDate() - 7);
  else desde.setDate(desde.getDate() - 30);
  return { desde: desde.toISOString(), hasta: hasta.toISOString() };
}

function plantillaBloques(tipo: Tipo): Array<{ tipo: string; titulo: string }> {
  if (tipo === "alerta") return [
    { tipo: "portada", titulo: "ALERTA K2 — Riesgo Crítico" },
    { tipo: "evento", titulo: "Evento detectado" },
    { tipo: "texto", titulo: "Impacto inmediato" },
    { tipo: "acciones", titulo: "Acciones sugeridas" },
    { tipo: "fuentes", titulo: "Fuentes" },
  ];
  if (tipo === "radar") return [
    { tipo: "portada", titulo: "Reporte Diario K2" },
    { tipo: "mensaje_ejecutivo", titulo: "Mensaje del día" },
    { tipo: "hallazgos", titulo: "Noticias del día" },
    { tipo: "acciones", titulo: "Recomendaciones" },
    { tipo: "fuentes", titulo: "Fuentes" },
  ];
  if (tipo === "semanal") return [
    { tipo: "portada", titulo: "Reporte Semanal K2" },
    { tipo: "resumen", titulo: "Resumen ejecutivo" },
    { tipo: "hallazgos", titulo: "Hallazgos clave" },
    { tipo: "tendencias", titulo: "Línea de tiempo" },
    { tipo: "texto", titulo: "Análisis rápido" },
    { tipo: "escenarios", titulo: "Proyección próxima semana" },
    { tipo: "acciones", titulo: "Recomendaciones" },
    { tipo: "fuentes", titulo: "Fuentes y metodología" },
  ];
  return [
    { tipo: "portada", titulo: "Reporte Mensual K2" },
    { tipo: "resumen", titulo: "Resumen ejecutivo" },
    { tipo: "hallazgos", titulo: "Alertas estratégicas del entorno" },
    { tipo: "texto", titulo: "Impacto transversal en seguridad" },
    { tipo: "mapa", titulo: "Panorama regional de riesgo" },
    { tipo: "tendencias", titulo: "Línea de tiempo del mes" },
    { tipo: "escenarios", titulo: "Proyecciones de corto plazo" },
    { tipo: "mensaje_ejecutivo", titulo: "Conclusión" },
    { tipo: "acciones", titulo: "Recomendaciones" },
    { tipo: "cta", titulo: "Contacto y emergencias" },
    { tipo: "fuentes", titulo: "Fuentes y metodología" },
  ];
}

async function llenarBloques(systemPrompt: string, model: string, tipo: Tipo, eventos: Array<Record<string, unknown>>, plantilla: Array<{ tipo: string; titulo: string }>) {
  const schema = {
    type: "object",
    properties: {
      nombre: { type: "string" },
      bloques: {
        type: "array",
        items: {
          type: "object",
          properties: {
            tipo: { type: "string" },
            titulo: { type: "string" },
            contenido: { type: "string" },
          },
          required: ["tipo", "titulo", "contenido"],
          additionalProperties: false,
        },
      },
    },
    required: ["nombre", "bloques"],
    additionalProperties: false,
  };

  const userPrompt = `Genera un entregable tipo "${TIPO_LABELS[tipo]}" con ${eventos.length} eventos clasificados.

PLANTILLA DE BLOQUES (llena "contenido" de cada bloque):
${JSON.stringify(plantilla, null, 2)}

EVENTOS (JSON):
${JSON.stringify(eventos, null, 2)}

Reglas:
- Cada bloque tiene "tipo", "titulo" y "contenido" (texto en formato Markdown, entre 3 y 12 líneas).
- Devuelve exactamente ${plantilla.length} bloques en el mismo orden que la plantilla.
- El campo "nombre" debe ser un título corto tipo "Reporte Diario · <fecha>".`;

  return await geminiJson({ model, systemPrompt, userPrompt, schema });

}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const body = await req.json().catch(() => ({}));
    const tipo = (body?.tipo ?? "radar") as Tipo;
    if (!["alerta", "radar", "semanal", "mensual"].includes(tipo)) {
      return new Response(JSON.stringify({ ok: false, error: "tipo inválido" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { desde, hasta } = rangoParaTipo(tipo);

    let query = sb.from("events").select("*").gte("fecha_evento", desde).lte("fecha_evento", hasta).order("prioridad", { ascending: true });
    if (tipo === "alerta") query = query.eq("prioridad", "P1");

    const { data: eventos, error } = await query.limit(50);
    if (error) throw error;
    if (!eventos || eventos.length === 0) {
      return new Response(JSON.stringify({ ok: false, error: "No hay eventos en el rango" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { data: prompt } = await sb.from("ai_prompts").select("*").eq("key", "generate_deliverable").maybeSingle();
    if (!prompt) throw new Error("Prompt 'generate_deliverable' no configurado");

    const plantilla = plantillaBloques(tipo);
    const eventosResumidos = eventos.map((e) => ({
      id: e.id, titulo: e.titulo, prioridad: e.prioridad, tipo_evento: e.tipo_evento,
      region: e.region, sectores_expuestos: e.sectores_expuestos, resumen: e.resumen,
      analisis: e.analisis, fecha_evento: e.fecha_evento,
    }));

    const generado = await llenarBloques(prompt.system_prompt, prompt.model, tipo, eventosResumidos, plantilla);

    const bloques = (generado.bloques as Array<{ tipo: string; titulo: string; contenido: string }>).map((b, i) => ({
      id: crypto.randomUUID(), orden: i + 1, tipo: b.tipo, titulo: b.titulo, contenido: b.contenido,
    }));

    const sectores = Array.from(new Set(eventos.flatMap((e) => e.sectores_expuestos ?? [])));
    const regiones = Array.from(new Set(eventos.map((e) => e.region).filter(Boolean)));

    const { data: newDel, error: insErr } = await sb.from("deliverables").insert({
      tipo, nombre: generado.nombre ?? `${TIPO_LABELS[tipo]} · ${new Date().toLocaleDateString("es-PE")}`,
      estado: "en_edicion", bloques, event_ids: eventos.map((e) => e.id),
      sectores, regiones,
      fecha_evento_inicio: desde, fecha_evento_fin: hasta,
    }).select().single();
    if (insErr) throw insErr;

    return new Response(JSON.stringify({ ok: true, deliverable: newDel }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-deliverable error:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
