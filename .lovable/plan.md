# Plan: Pausar todo el scrapeo

Detener la ingesta automática sin borrar fuentes ni configuración.

## Cambios

### 1. Desactivar todas las fuentes
Migración que setea `sources.activo = false` para todas las filas. Queda el registro intacto; sólo se apagan.

### 2. Desprogramar el cron de `ingest-sources`
Ejecutar `cron.unschedule(...)` sobre el job que dispara `ingest-sources` (buscar en `cron.job` por nombre/URL de la función) vía `supabase--insert`. Esto evita que corra aunque alguien reactive una fuente por error.

### 3. Guardia dura en la función `ingest-sources`
Añadir al inicio del handler un short-circuit:
```ts
return new Response(JSON.stringify({ paused: true, processed: 0 }), { status: 200, headers: corsHeaders });
```
Así, si algo externo la invoca, no consume Firecrawl ni tokens.

### 4. `classify-news` sigue disponible
No se pausa: permite terminar de clasificar lo que ya está en `raw_news` pendiente si el usuario quiere. No se toca el cron de clasificación.

## Cómo reanudar después
- Quitar el short-circuit de `ingest-sources`.
- Reactivar fuentes desde `/fuentes`.
- Re-crear el cron con `cron.schedule(...)`.

## Fuera de alcance
- Optimizaciones de tokens (prefiltro, batching, cooldown) — quedan para un plan posterior cuando se decida reanudar.
- Borrar fuentes o datos históricos.

## Archivos
- Migración SQL: `update sources set activo = false`.
- `supabase--insert`: `cron.unschedule('<job_name>')`.
- `supabase/functions/ingest-sources/index.ts`: guardia de pausa al inicio.
