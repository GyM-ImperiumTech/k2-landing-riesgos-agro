import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EVENTOS, track } from "@/lib/analytics";

/**
 * Envuelve cada bloque numerado del reporte (01..07) y reporta una sola vez
 * cuando el visitante llega a él, para poder medir hasta dónde leyó.
 *
 * Usa IntersectionObserver (no eventos de scroll) para no castigar el
 * rendimiento, y se desconecta tras el primer disparo.
 */
export function SeccionReporte({
  id,
  numero,
  nombre,
  zona,
  className,
  children,
}: {
  /** Ancla estable, ej. "radar-regional" — también sirve para enlaces. */
  id: string;
  /** Número visible del bloque, ej. "01". */
  numero?: string;
  /** Nombre que se envía a analítica. */
  nombre: string;
  zona?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  // La marca de "ya reportada" vive en un ref, no en el observer: si el efecto
  // se re-ejecutara (por un prop recalculado en el padre) se crearía un
  // observer nuevo y la sección se contaría dos veces.
  const reportada = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || reportada.current) continue;
          reportada.current = true;
          track(EVENTOS.seccionVista, { seccion: id, seccion_nombre: nombre, seccion_numero: numero, zona });
          obs.disconnect();
        }
      },
      // Se dispara cuando la sección entra en la banda central del viewport.
      // No se usa `threshold` porque es relativo al tamaño del PROPIO elemento:
      // secciones más altas que la pantalla (el carrusel, el mapa) nunca
      // llegarían al porcentaje y no se registrarían nunca.
      { rootMargin: "-25% 0px -25% 0px", threshold: 0 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [id, nombre, numero, zona]);

  return (
    // `data-bloque` deja el número visible para que el hook de compromiso
    // (`useReporteEngagement`) calcule la profundidad máxima alcanzada.
    <section ref={ref} id={id} data-bloque={numero} className={cn("k2-fade-up scroll-mt-8", className)}>
      {children}
    </section>
  );
}
