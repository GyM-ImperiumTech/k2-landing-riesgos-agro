// Helper para llamar directamente a la API de Google Gemini (Google AI Studio),
// evitando el consumo de tokens del Lovable AI Gateway.
//
// Requiere el secreto GEMINI_API_KEY (empieza con "AIza..."), obtenido en
// https://aistudio.google.com/apikey

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

// Normaliza el nombre de modelo (acepta "google/gemini-2.5-flash-lite" o "gemini-2.5-flash-lite")
function normalizeModel(model: string): string {
  return model.replace(/^google\//, "");
}

// Convierte un JSON Schema estilo OpenAI/JSON-schema al subset aceptado por Gemini.
// Gemini no soporta "additionalProperties" ni tipos union como ["integer","null"].
function toGeminiSchema(schema: any): any {
  if (!schema || typeof schema !== "object") return schema;
  if (Array.isArray(schema)) return schema.map(toGeminiSchema);
  const out: any = {};
  for (const [k, v] of Object.entries(schema)) {
    if (k === "additionalProperties") continue;
    if (k === "type" && Array.isArray(v)) {
      // Toma el primer tipo no-"null" y marca nullable si aplica.
      const nonNull = (v as string[]).filter((t) => t !== "null");
      out.type = nonNull[0] ?? "string";
      if ((v as string[]).includes("null")) out.nullable = true;
      continue;
    }
    out[k] = toGeminiSchema(v as any);
  }
  return out;
}

export interface GeminiJsonCallOpts {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  schema: Record<string, unknown>;
}

/**
 * Llama a Gemini con salida JSON estructurada (responseSchema).
 * Devuelve el objeto parseado.
 */
export async function geminiJson({ model, systemPrompt, userPrompt, schema }: GeminiJsonCallOpts): Promise<any> {
  if (!GEMINI_API_KEY) {
    throw new Error("Falta el secreto GEMINI_API_KEY. Configúralo en Lovable Cloud (obtenlo en https://aistudio.google.com/apikey).");
  }
  const modelId = normalizeModel(model);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${GEMINI_API_KEY}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: toGeminiSchema(schema),
        temperature: 0.2,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini API ${res.status}: ${body.slice(0, 500)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini devolvió respuesta vacía");
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`No se pudo parsear JSON de Gemini: ${String(e)} — texto: ${text.slice(0, 300)}`);
  }
}
