// Generado por Supabase. Editado a mano: se difiere la creación del cliente para
// que la app NO crashee al cargar cuando faltan las env de Supabase. Solo la
// landing de suscripción (/suscribirse-mineria) lo usa; los reportes por zona no.
// Antes, `createClient` corría al importar el módulo y tiraba "supabaseUrl is
// required" en el build de producción (sin VITE_SUPABASE_*), tumbando toda la SPA.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;


function isNewSupabaseApiKey(value: string): boolean {
  return value.startsWith('sb_publishable_') || value.startsWith('sb_secret_');
}

function createSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    // New Supabase API keys are opaque strings, not bearer JWTs.
    if (isNewSupabaseApiKey(supabaseKey) && headers.get('Authorization') === `Bearer ${supabaseKey}`) {
      headers.delete('Authorization');
    }

    headers.set('apikey', supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

let _cliente: SupabaseClient<Database> | null = null;

/** Crea el cliente la primera vez que se usa (no al importar el módulo). */
function obtenerCliente(): SupabaseClient<Database> {
  if (_cliente) return _cliente;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error(
      "Supabase no está configurado (faltan VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY). " +
      "Solo la landing de suscripción lo necesita; los reportes por zona no.",
    );
  }
  _cliente = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: {
      fetch: createSupabaseFetch(SUPABASE_PUBLISHABLE_KEY),
    },
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
    },
  });
  return _cliente;
}

// Proxy: importar `supabase` no construye nada; el cliente real se crea al
// acceder a cualquier propiedad (p. ej. `supabase.from(...)`).
export const supabase = new Proxy({} as SupabaseClient<Database>, {
  get(_target, prop, receiver) {
    const cliente = obtenerCliente();
    const valor = Reflect.get(cliente as object, prop, receiver);
    return typeof valor === "function" ? valor.bind(cliente) : valor;
  },
});
