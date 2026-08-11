# K2 Insight Hub

Plataforma de monitoreo/inteligencia de riesgo para K2 Seguridad y Resguardo. React + Vite + TypeScript + shadcn/ui + Tailwind, con Zustand (persistido en localStorage) como store de estado y Supabase (Lovable Cloud) como backend real de datos e ingesta de noticias.

- `npm run dev` — servidor de desarrollo (Vite).
- `npm run build` — build de producción.
- `src/pages` — páginas/rutas de la app (definidas en `src/App.tsx`).
- `src/store/k2Store.ts` — estado global (Zustand).
- `src/types/k2.ts` — tipos de dominio.
- `supabase/` — migraciones y funciones edge (ingesta, clasificación, generación de entregables).

Rutas públicas (sin layout/login): `/login`, `/suscribirse`, `/reporte/:prospectoId`.

<!-- vulcano:log -->
- 2026-08-11 — Se creó la landing pública `/reporte/:prospectoId` de prospección minera (10 empresas, zonas norte/centro/sur) con noticias de zona, mapa de riesgo nacional, noticias globales, análisis y recomendaciones; se dejó preparado (sin activar) el bloque de Google Analytics (archivos clave: src/pages/ReporteProspecto.tsx, src/data/prospectosMineria.ts, src/data/contenidoReporteMineria.ts, src/lib/analytics.ts, src/types/k2.ts, src/App.tsx)
<!-- /vulcano:log -->
