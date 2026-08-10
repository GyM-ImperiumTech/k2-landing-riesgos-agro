// Ingest sources: iterates active sources, fetches RSS or scrapes via Firecrawl,
// deduplicates by SHA-256 hash, and inserts new items into public.raw_news.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY")!;

// Descarta items con fecha de publicación anterior a esta ventana.
const MAX_AGE_HOURS = 72;

// PAUSA GLOBAL: mientras esté en true, la función no scrapea nada.
const INGEST_PAUSED = true;

async function sha256(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function normalizeUrl(u: string): string {
  try {
    const url = new URL(u);
    url.search = "";
    url.hash = "";
    let s = url.toString().toLowerCase();
    if (s.endsWith("/")) s = s.slice(0, -1);
    return s;
  } catch {
    return u.toLowerCase().trim();
  }
}

function parseRss(xml: string): Array<{ titulo: string; url: string; publicado: string | null; contenido: string }> {
  const items: Array<{ titulo: string; url: string; publicado: string | null; contenido: string }> = [];
  const itemRegex = /<item[\s\S]*?<\/item>/gi;
  const matches = xml.match(itemRegex) ?? [];
  for (const it of matches) {
    const title = (it.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").trim();
    const link = (it.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "").trim();
    const pub = it.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() ?? null;
    const desc = (it.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").trim();
    if (title && link) items.push({ titulo: title, url: link, publicado: pub, contenido: desc });
  }
  return items;
}

async function scrapeWithFirecrawl(url: string): Promise<{ titulo: string; contenido: string }> {
  const res = await fetch("https://connector-gateway.lovable.dev/firecrawl/v2/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": FIRECRAWL_API_KEY,
    },
    body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true }),
  });
  if (!res.ok) throw new Error(`Firecrawl ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const md = data?.data?.markdown ?? data?.markdown ?? "";
  const title = data?.data?.metadata?.title ?? data?.metadata?.title ?? url;
  return { titulo: title, contenido: md };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  if (INGEST_PAUSED) {
    return new Response(
      JSON.stringify({ paused: true, processed: 0, message: "Ingesta pausada globalmente" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }


  const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const sourceId: string | undefined = body?.source_id;

    let query = sb.from("sources").select("*").eq("activa", true);
    if (sourceId) query = sb.from("sources").select("*").eq("id", sourceId);
    const { data: sources, error } = await query;
    if (error) throw error;

    let inserted = 0;
    let skipped = 0;
    const results: Array<Record<string, unknown>> = [];

    for (const src of sources ?? []) {
      try {
        let items: Array<{ titulo: string; url: string; publicado: string | null; contenido: string }> = [];

        if (src.metodo === "rss") {
          const r = await fetch(src.url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; K2RiskBot/1.0; +https://k2.pe)",
              "Accept": "application/rss+xml, application/xml, text/xml, */*",
            },
          });
          if (!r.ok) throw new Error(`RSS ${r.status}`);
          items = parseRss(await r.text()).slice(0, 20);
        } else if (src.metodo === "scrape") {
          const s = await scrapeWithFirecrawl(src.url);
          items = [{ titulo: s.titulo, url: src.url, publicado: null, contenido: s.contenido }];
        } else {
          continue;
        }

        const cutoff = Date.now() - MAX_AGE_HOURS * 3600 * 1000;
        let outOfWindow = 0;
        for (const it of items) {
          const pubDate = it.publicado ? new Date(it.publicado) : null;
          if (pubDate && !isNaN(pubDate.getTime()) && pubDate.getTime() < cutoff) {
            outOfWindow++;
            continue;
          }
          const normUrl = normalizeUrl(it.url);
          const hash = await sha256(normUrl);

          // Dedup adicional: si ya existe raw_news con misma URL normalizada, saltar
          const { data: existing } = await sb.from("raw_news").select("id").eq("hash", hash).maybeSingle();
          if (existing) { skipped++; continue; }

          const { error: insErr } = await sb.from("raw_news").insert({
            source_id: src.id,
            hash,
            titulo: it.titulo.slice(0, 500),
            url: it.url,
            publicado_en: pubDate ? pubDate.toISOString() : null,
            raw_content: it.contenido?.slice(0, 8000) ?? null,
          });
          if (insErr) {
            if (insErr.code === "23505") skipped++;
            else console.error("insert error", insErr);
          } else inserted++;
        }

        await sb.from("sources").update({ ultima_lectura: new Date().toISOString() }).eq("id", src.id);
        results.push({ source: src.nombre, items: items.length, out_of_window: outOfWindow });
      } catch (e) {
        console.error(`Error en fuente ${src.nombre}:`, e);
        results.push({ source: src.nombre, error: String(e) });
      }
    }

    return new Response(JSON.stringify({ ok: true, inserted, skipped, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ingest-sources error:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
