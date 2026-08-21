import type { ZonaMinera } from "@/types/k2";

// Un solo build sirve las 3 zonas desde subdominios distintos que apuntan a la
// misma EC2 (reporte-norte / reporte-centro / reporte-sur .k2.com.pe). Derivamos
// la zona del hostname para que el subdominio pelado renderice su reporte.
// Norte es el default: cubre `reporte-norte`, `localhost` y GitHub Pages.
export const zonaDesdeHost = (): ZonaMinera => {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  if (host.startsWith("reporte-centro")) return "centro";
  if (host.startsWith("reporte-sur")) return "sur";
  return "norte";
};
