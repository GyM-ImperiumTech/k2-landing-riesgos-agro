import { useEffect } from "react";
import { EVENTOS, track } from "@/lib/analytics";

/**
 * Mide el compromiso de lectura del reporte a nivel de PÁGINA, montado una sola
 * vez en el armazón (`PublicReportShell`) para no duplicar lógica por bloque:
 *
 *  - `reporte_scroll_depth`  → hitos 25/50/75/100 % de scroll, una vez cada uno.
 *  - `reporte_tiempo_activo` → hitos 15/30/60/120 s de lectura ACTIVA (se pausa
 *    cuando la pestaña está oculta, vía Page Visibility), una vez cada uno.
 *  - `reporte_completo`      → el visitante llegó al último bloque (#metodologia).
 *  - `reporte_link_saliente` / `reporte_contacto_click` → clics en enlaces
 *    externos o de contacto, por delegación en `document` (captura cualquier
 *    enlace de la página, incluidos los de marca/footer). Se excluyen los que
 *    ya miden su propio evento (marcados con `data-k2-tracked`: fuente y CTA).
 *  - `reporte_salida`        → al abandonar (`pagehide`, con respaldo en
 *    `visibilitychange` a hidden): profundidad máxima (bloque y % de scroll) y
 *    tiempo activo total.
 *
 * Ningún parámetro lleva datos personales.
 */

const HITOS_SCROLL = [25, 50, 75, 100];
const HITOS_TIEMPO = [15, 30, 60, 120];

export function useReporteEngagement(zona?: string) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    let scrollMax = 0;
    let bloqueMax = 0;
    let segundosActivos = 0;
    let salidaEmitida = false;
    let completoEmitido = false;
    const scrollDisparados = new Set<number>();
    const tiempoDisparados = new Set<number>();

    /* ── Scroll: hitos + profundidad máxima (scroll y bloque) ─────────────── */
    let rafPend = false;
    const medirScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total <= 0 ? 100 : Math.min(100, Math.round((window.scrollY / total) * 100));
      if (pct > scrollMax) scrollMax = pct;

      // Bloque máximo alcanzado: la sección con mayor `data-bloque` cuyo borde
      // superior ya cruzó la mitad del viewport.
      const medio = window.innerHeight * 0.5;
      document.querySelectorAll<HTMLElement>("[data-bloque]").forEach((el) => {
        if (el.getBoundingClientRect().top <= medio) {
          const n = Number(el.dataset.bloque);
          if (!Number.isNaN(n) && n > bloqueMax) bloqueMax = n;
        }
      });

      for (const h of HITOS_SCROLL) {
        if (scrollMax >= h && !scrollDisparados.has(h)) {
          scrollDisparados.add(h);
          track(EVENTOS.scrollDepth, { porcentaje: h, zona });
        }
      }
    };
    const onScroll = () => {
      if (rafPend) return;
      rafPend = true;
      window.requestAnimationFrame(() => {
        rafPend = false;
        medirScroll();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    medirScroll();

    /* ── Tiempo de lectura activo (se detiene si la pestaña está oculta) ───── */
    const intervalo = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      segundosActivos += 1;
      for (const h of HITOS_TIEMPO) {
        if (segundosActivos >= h && !tiempoDisparados.has(h)) {
          tiempoDisparados.add(h);
          track(EVENTOS.tiempoActivo, { segundos: h, zona });
        }
      }
    }, 1000);

    /* ── Reporte completo: llegó al último bloque (07 · Metodología) ──────── */
    let obs: IntersectionObserver | undefined;
    const ultimo = document.getElementById("metodologia");
    if (ultimo && typeof IntersectionObserver !== "undefined") {
      obs = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting && !completoEmitido) {
              completoEmitido = true;
              track(EVENTOS.completo, { zona });
              obs?.disconnect();
            }
          }
        },
        { rootMargin: "-25% 0px -25% 0px", threshold: 0 },
      );
      obs.observe(ultimo);
    }

    /* ── Enlaces salientes / de contacto (delegación en document) ──────────── */
    const onClickDoc = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      // Los enlaces que ya reportan su propio evento (fuente, CTA) se saltan
      // para no contar dos veces.
      if (a.dataset.k2Tracked) return;

      const href = a.getAttribute("href") ?? "";
      if (/^tel:/i.test(href)) {
        track(EVENTOS.contactoClick, { tipo: "telefono", destino: href.replace(/^tel:/i, ""), zona });
        return;
      }
      if (/^mailto:/i.test(href)) {
        track(EVENTOS.contactoClick, { tipo: "email", destino: href.replace(/^mailto:/i, ""), zona });
        return;
      }
      if (/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/i.test(href)) {
        track(EVENTOS.contactoClick, { tipo: "whatsapp", destino: href, zona });
        return;
      }
      if (/^https?:\/\//i.test(href)) {
        try {
          const u = new URL(href, window.location.href);
          if (u.host !== window.location.host) {
            track(EVENTOS.linkSaliente, { url: href, zona });
          }
        } catch {
          // href malformado: no se reporta.
        }
      }
    };
    document.addEventListener("click", onClickDoc, true);

    /* ── Salida: profundidad máxima + tiempo activo total ─────────────────── */
    const emitirSalida = () => {
      if (salidaEmitida) return;
      salidaEmitida = true;
      track(EVENTOS.salida, {
        bloque_max: bloqueMax,
        scroll_max: scrollMax,
        segundos: segundosActivos,
        zona,
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") emitirSalida();
    };
    window.addEventListener("pagehide", emitirSalida);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearInterval(intervalo);
      obs?.disconnect();
      document.removeEventListener("click", onClickDoc, true);
      window.removeEventListener("pagehide", emitirSalida);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [zona]);
}
