# K2 Insight Hub

Plataforma de monitoreo/inteligencia de riesgo para K2 Seguridad y Resguardo. React + Vite + TypeScript + shadcn/ui + Tailwind, con Zustand (persistido en localStorage) como store de estado y Supabase (Lovable Cloud) como backend real de datos e ingesta de noticias.

- `npm run dev` — servidor de desarrollo (Vite).
- `npm run build` — build de producción.
- `src/pages` — páginas/rutas de la app (definidas en `src/App.tsx`).
- `src/store/k2Store.ts` — estado global (Zustand).
- `src/types/k2.ts` — tipos de dominio.
- `supabase/` — migraciones y funciones edge (ingesta, clasificación, generación de entregables).

Rutas públicas (sin layout/login): `/login`, `/suscribirse`, `/suscribirse-mineria`, `/reporte/:prospectoId`, `/reporte/zona/:zona`.

<!-- vulcano:log -->
- 2026-08-11 — Se creó la landing pública `/reporte/:prospectoId` de prospección minera (10 empresas, zonas norte/centro/sur) con noticias de zona, mapa de riesgo nacional, noticias globales, análisis y recomendaciones; se dejó preparado (sin activar) el bloque de Google Analytics (archivos clave: src/pages/ReporteProspecto.tsx, src/data/prospectosMineria.ts, src/data/contenidoReporteMineria.ts, src/lib/analytics.ts, src/types/k2.ts, src/App.tsx)
- 2026-08-11 — Se amplió la clasificación de zona minera a todos los departamentos relevantes del Perú (`getZonaByUbicacion`, con test), se agregó el formulario público `/suscribirse-mineria` que clasifica al suscriptor por zona (migración `zona`/`celular` en `subscribers`), se extrajo el bloque de noticias/mapa/análisis a `NoticiasZonaList` y se creó la pantalla pública `/reporte/zona/:zona`; se agregó `casosExitoMineria.ts` con casos de éxito placeholder por zona (archivos clave: src/data/prospectosMineria.ts, src/pages/SuscribirseMineria.tsx, src/components/reporte/NoticiasZonaList.tsx, src/pages/NoticiasZona.tsx, src/data/casosExitoMineria.ts, supabase/migrations/20260811161500_*.sql, src/App.tsx)
- 2026-08-11 — Se agregó el bloque "Páginas públicas" en Configuración (pestaña Operación) con enlaces de previsualización (nueva pestaña) al formulario de suscripción minera, las 3 pantallas de noticias por zona y un reporte de prospecto de ejemplo (archivos clave: src/pages/Configuracion.tsx)
- 2026-08-11 — Se aplicó la identidad visual K2 (fondo oscuro, turquesa/dorado de marca, tipografía Poppins, logo, `k2-tech-card`) a las 3 pantallas públicas de minería y se rehízo el mapa de riesgo nacional con zonas norte/centro/sur diferenciadas por color y leyenda legible, sin tocar datos ni lógica de zonas (archivos clave: src/pages/SuscribirseMineria.tsx, src/pages/NoticiasZona.tsx, src/pages/ReporteProspecto.tsx, src/components/reporte/NoticiasZonaList.tsx, src/components/k2/SimpleMap.tsx, src/components/k2/NoticiaCard.tsx)
- 2026-08-11 — Se detectó que la identidad `.k2-landing` (fondo negro + dorado) nunca se aplicaba de verdad en las 3 pantallas públicas de minería (seguían con `bg-background`/`bg-sidebar` del dashboard); se corrigió envolviéndolas en `.k2-landing` y usando las utilidades `eyebrow`/`cyan-divider`/`bg-background-elev`. Se corrigió además `SimpleMap`: la zona "norte" usaba `hsl(var(--primary))`, que dentro de `.k2-landing` es dorado — igual que la zona "centro" — volviendo el mapa iligible; ahora usa colores de leyenda fijos (turquesa/dorado/violeta). También se corrigió que el mapa marcaba como "con actividad" las ~24 regiones del país en vez de solo las regiones con noticias reales (archivos clave: src/pages/SuscribirseMineria.tsx, src/pages/NoticiasZona.tsx, src/pages/ReporteProspecto.tsx, src/components/reporte/NoticiasZonaList.tsx, src/components/k2/SimpleMap.tsx)
<!-- /vulcano:log -->
