/**
 * Medición del reporte, preparada para GA4 y/o Google Tag Manager.
 *
 * Está DESACTIVADA hasta que la landing viva en el dominio real de K2. Para
 * activarla no hay que tocar componentes: basta definir las variables de
 * entorno en el build (`.env.production`):
 *
 *   VITE_GA4_ID=G-XXXXXXXXXX     → carga gtag.js y envía eventos a GA4
 *   VITE_GTM_ID=GTM-XXXXXXX      → carga GTM y empuja eventos al dataLayer
 *
 * Se puede usar una, otra o ambas. Sin ninguna de las dos, `track()` no hace
 * ninguna petición ni carga ningún script: queda como no-op.
 *
 * Todos los eventos se empujan SIEMPRE al `dataLayer`, incluso con GTM
 * ausente, para que al conectar GTM los disparadores ya encuentren los datos.
 */

const GA4_ID = import.meta.env.VITE_GA4_ID as string | undefined;
const GTM_ID = import.meta.env.VITE_GTM_ID as string | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Nombres de evento — centralizados para que GTM tenga un contrato estable. */
export const EVENTOS = {
  /** Visita al reporte (una por carga de la landing). */
  verReporte: "reporte_view",
  /** El visitante cambió de noticia en un carrusel. */
  noticiaCambio: "reporte_noticia_slide",
  /** Clic en "Ver fuente oficial". */
  fuenteClic: "reporte_fuente_click",
  /** El visitante alcanzó una sección del reporte al hacer scroll. */
  seccionVista: "reporte_seccion_view",
  /** Clic en el CTA "Conocer más de K2". */
  ctaK2: "reporte_cta_k2_click",
} as const;

type Params = Record<string, string | number | boolean | undefined>;

let iniciado = false;

function inyectar(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

/** Carga los scripts una sola vez, de forma diferida (idempotente). */
function iniciar() {
  if (iniciado || typeof window === "undefined") return;
  iniciado = true;

  window.dataLayer = window.dataLayer || [];

  if (GA4_ID) {
    inyectar(`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`);
    window.gtag = (...args: unknown[]) => window.dataLayer?.push(args);
    window.gtag("js", new Date());
    // `send_page_view: false`: la landing es una SPA y las vistas se envían a
    // mano, para que el path incluya la zona correcta del reporte.
    window.gtag("config", GA4_ID, { send_page_view: false });
  }

  if (GTM_ID) {
    inyectar(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
  }
}

/**
 * Registra un evento. Sin IDs configurados no hace nada más que dejarlo en el
 * `dataLayer` en memoria, así que es seguro llamarla desde cualquier parte.
 */
export function track(evento: string, params: Params = {}) {
  if (typeof window === "undefined") return;

  const limpio: Params = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) limpio[k] = v;
  }

  if (GA4_ID || GTM_ID) iniciar();

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, ...limpio });

  if (GA4_ID && window.gtag) window.gtag("event", evento, limpio);
}

/** Visita al reporte. `zona` permite separar norte/centro/sur en los informes. */
export function trackVistaReporte(zona: string, path: string) {
  // `page_location` va con la URL COMPLETA a propósito: es de ahí de donde GA4
  // lee los `utm_*` de las campañas de correo. `page_path` viene del router y
  // no incluye la query, así que enviando solo eso la atribución quedaba a
  // merced del valor por defecto (y se pierde si alguien lo sobrescribe desde
  // GTM). Los reportes por zona siguen usando `page_path`, que es estable.
  const url = typeof window !== "undefined" ? window.location.href : path;
  const comunes = { page_path: path, page_location: url, page_title: document.title };
  track(EVENTOS.verReporte, { zona, ...comunes });
  if (GA4_ID && window.gtag) {
    window.gtag("event", "page_view", comunes);
  }
}

/** Compatibilidad con las landings que ya llamaban a `trackPageView`. */
export function trackPageView(path: string) {
  track("page_view", { page_path: path });
}
