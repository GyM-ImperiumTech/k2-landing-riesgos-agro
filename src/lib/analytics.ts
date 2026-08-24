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
 *
 * ── Atribución ABM ──────────────────────────────────────────────────────────
 * El link de entrada de cada campaña trae parámetros `k2_*` (tokens opacos, sin
 * dato personal) que identifican el envío/pieza/cuenta/contacto. Se leen UNA
 * sola vez al cargar (`capturarAtribucion`), se persisten en `sessionStorage`
 * para que sobrevivan la navegación interna del SPA (donde la query ya no
 * viaja) y `track()` los mergea automáticamente en CADA evento. Así todos los
 * eventos quedan atados al envío sin tocar cada llamada.
 *
 * ── Cobertura de eventos (ver `EVENTOS`) ────────────────────────────────────
 * Vista, cambio de noticia (solo manual), clic en fuente, vista de sección,
 * clic en CTA, profundidad de scroll, tiempo de lectura activo, reporte
 * completo, interacción con el mapa, enlaces salientes, clics de contacto y
 * salida con la profundidad máxima alcanzada.
 */

const GA4_ID = import.meta.env.VITE_GA4_ID as string | undefined;
const GTM_ID = import.meta.env.VITE_GTM_ID as string | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/** Nombres de evento — centralizados para que GTM tenga un contrato estable. */
export const EVENTOS = {
  /** Visita al reporte (una por carga de la landing). */
  verReporte: "reporte_view",
  /** El visitante cambió de noticia en un carrusel (solo cambio MANUAL). */
  noticiaCambio: "reporte_noticia_slide",
  /** Clic en "Ver fuente oficial". */
  fuenteClic: "reporte_fuente_click",
  /** El visitante alcanzó una sección del reporte al hacer scroll. */
  seccionVista: "reporte_seccion_view",
  /** Clic en el CTA "Conocer más de K2". */
  ctaK2: "reporte_cta_k2_click",
  /** Hito de scroll de la página (25/50/75/100 %), cada uno una sola vez. */
  scrollDepth: "reporte_scroll_depth",
  /** Hito de tiempo de lectura ACTIVO (15/30/60/120 s), cada uno una vez. */
  tiempoActivo: "reporte_tiempo_activo",
  /** El visitante llegó al último bloque (07 · Metodología y fuentes). */
  completo: "reporte_completo",
  /** Interacción con el Mapa de Riesgo (clic en una región/marcador). */
  mapaInteraccion: "reporte_mapa_interaccion",
  /** Clic en un enlace externo NO cubierto por fuente/CTA (marca, footer…). */
  linkSaliente: "reporte_link_saliente",
  /** Clic en enlaces de contacto (tel/mailto/WhatsApp) — alta intención. */
  contactoClick: "reporte_contacto_click",
  /** Salida de la página: profundidad máxima + tiempo activo total. */
  salida: "reporte_salida",
  /** Envío del formulario de lead al final del reporte (alta intención). */
  leadForm: "reporte_lead_form",
} as const;

type Params = Record<string, string | number | boolean | undefined>;

let iniciado = false;

/* ── Atribución ABM ──────────────────────────────────────────────────────── */

/** Parámetros de atribución que trae el link de entrada. Tokens opacos. */
const PARAMS_ABM = [
  "k2_eid",
  "k2_prog",
  "k2_ola",
  "k2_pieza",
  "k2_envio",
  "k2_cuenta",
  "k2_contacto",
] as const;

const SS_KEY_ABM = "k2_abm_atribucion";

/** Atribución en memoria, mergeada en cada evento por `track()`. */
let atribucion: Record<string, string> = {};

/**
 * Lee los `k2_*` de la URL de entrada y los deja disponibles para todos los
 * eventos. Se corre una vez al cargar el módulo, pero es idempotente y
 * re-ejecutable (útil en tests). La query solo viaja en el link de entrada, así
 * que se persiste en `sessionStorage` para que sobreviva la navegación interna.
 */
export function capturarAtribucion() {
  if (typeof window === "undefined") return;

  let base: Record<string, string> = {};
  try {
    const raw = window.sessionStorage?.getItem(SS_KEY_ABM);
    if (raw) base = JSON.parse(raw) as Record<string, string>;
  } catch {
    // sessionStorage puede fallar (modo privado, cuota); seguimos con la URL.
  }

  let cambio = false;
  try {
    const params = new URLSearchParams(window.location.search);
    for (const k of PARAMS_ABM) {
      const v = params.get(k);
      if (v != null && v !== "") {
        base[k] = v;
        cambio = true;
      }
    }
  } catch {
    // location.search inaccesible: nos quedamos con lo persistido.
  }

  atribucion = base;

  if (cambio) {
    try {
      window.sessionStorage?.setItem(SS_KEY_ABM, JSON.stringify(atribucion));
    } catch {
      // Persistir es best-effort; la atribución igual vive en memoria.
    }
  }
}

capturarAtribucion();

/**
 * Devuelve la atribución ABM capturada (`k2_*`), para que otros módulos —p. ej.
 * el formulario de lead— la incluyan en su payload sin volver a parsear la URL.
 * Se entrega una copia para que nadie mute el estado interno del módulo.
 */
export function getAtribucion(): Record<string, string> {
  return { ...atribucion };
}

/* ── Beacon de primera parte (Capa B) ────────────────────────────────────────
 * Además de dataLayer/gtag, replicamos el evento a un endpoint del MISMO origen
 * (`/abm-beacon`) para tener un registro propio, independiente de GA. Solo se
 * dispara cuando la visita es ABM real (hay `k2_eid` en la atribución); sin él
 * no se envía nada, para que el log quede limpio de tráfico casual. Es
 * fire-and-forget: nunca bloquea ni rompe si falla. */
function dispararBeacon(evento: string, datos: Params) {
  if (typeof window === "undefined") return;
  // Solo ABM real: sin `k2_eid` no hay beacon.
  if (!atribucion.k2_eid) return;

  try {
    const qs = new URLSearchParams();
    qs.set("ev", evento);
    for (const [k, v] of Object.entries(datos)) {
      if (typeof v === "string" || typeof v === "number") {
        qs.set(k, String(v));
      }
    }
    const url = `/abm-beacon?${qs.toString()}`;

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(url);
    } else {
      fetch(url, { method: "POST", keepalive: true }).catch(() => {
        // best-effort: nunca romper por el beacon.
      });
    }
  } catch {
    // best-effort: nunca romper por el beacon.
  }
}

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
    // IMPORTANTE: gtag.js reconoce los comandos (js/config/event) SOLO si en el
    // dataLayer encuentra el objeto `arguments` crudo, no un array. Con la forma
    // `(...args) => push(args)` se empujaba un Array y gtag.js lo ignoraba: GA
    // nunca se configuraba y no salía ningún `/collect`. Usamos la forma canónica.
    window.gtag = function gtag() {
      window.dataLayer = window.dataLayer || [];
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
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
 *
 * Cada evento arrastra automáticamente los `k2_*` de atribución ABM (si el link
 * de entrada los traía). Los params explícitos del evento tienen prioridad
 * sobre la atribución en caso de colisión de nombre.
 */
export function track(evento: string, params: Params = {}) {
  if (typeof window === "undefined") return;

  const limpio: Params = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) limpio[k] = v;
  }

  if (GA4_ID || GTM_ID) iniciar();

  const datos = { ...atribucion, ...limpio };

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, ...datos });

  if (GA4_ID && window.gtag) window.gtag("event", evento, datos);

  // Capa B: beacon de primera parte, independiente de GA (fire-and-forget).
  dispararBeacon(evento, datos);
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
