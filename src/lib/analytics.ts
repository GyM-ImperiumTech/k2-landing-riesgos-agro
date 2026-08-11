// Bloque de medición preparado para Google Analytics 4 — NO está activo.
// Para activarlo: completar GA_MEASUREMENT_ID con el ID de medición (G-XXXXXXX)
// y cambiar GA_ENABLED a true. Mientras GA_ENABLED sea false, esta función
// no hace ninguna petición ni carga ningún script.
const GA_ENABLED = false;
const GA_MEASUREMENT_ID = "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackPageView(path: string) {
  if (!GA_ENABLED || !GA_MEASUREMENT_ID) return;

  if (!window.gtag) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = (...args: unknown[]) => window.dataLayer?.push(args);
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID);
  }

  window.gtag("event", "page_view", { page_path: path });
}
