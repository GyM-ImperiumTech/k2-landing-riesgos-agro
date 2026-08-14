import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { Priority, ProyeccionRiesgo } from "@/types/k2";

const ALERTA_LABEL: Record<Priority, string> = {
  P1: "Alerta Roja",
  P2: "Alerta Naranja",
  P3: "Alerta Amarilla",
  P4: "Alerta Verde",
};

// Sobre rojo el texto va en blanco; sobre naranja/amarillo/verde en negro, que
// es lo que da contraste suficiente para leer la píldora.
const ALERTA_TEXTO: Record<Priority, string> = {
  P1: "#FFFFFF",
  P2: "#1A1A1A",
  P3: "#1A1A1A",
  P4: "#1A1A1A",
};

// "Proyecciones y recomendaciones": una fila por proyección — a la izquierda
// la proyección con su nivel de alerta y probabilidad, a la derecha la
// recomendación que le corresponde. En mobile cada par se apila.
export function ProyeccionesRiesgo({ proyecciones }: { proyecciones: ProyeccionRiesgo[] }) {
  return (
    // Padding lateral propio: al ir dentro de un FullBleed, sin esto las
    // tarjetas quedan pegadas al borde de la pantalla en mobile.
    <div className="mt-5 px-5 sm:px-7 md:px-10">
      {/* Cabecera de columnas: solo desde md, donde el par va lado a lado. */}
      <div className="hidden gap-5 md:grid md:grid-cols-2">
        <p className="eyebrow">Proyección</p>
        <p className="eyebrow">Recomendación K2</p>
      </div>

      {/* En una columna, proyección y recomendación se apilan y con el mismo
          gap para todo no se distinguía dónde terminaba un bloque y empezaba el
          siguiente. El aire entre bloques (40px) es ahora mayor que el aire
          dentro del bloque (12px), que es lo que agrupa visualmente el par.
          Desde `md` van lado a lado y los valores vuelven a los aprobados. */}
      <div className="mt-3 flex flex-col gap-10 md:gap-4">
        {proyecciones.map((p) => {
          const tone = REPORT_SEVERITY[p.prioridad];
          return (
            <div key={p.ambito} className="grid gap-3 md:grid-cols-2 md:gap-5">
              <div
                className="rounded-lg border-2 border-dashed p-4 sm:p-5"
                style={{ borderColor: tone.border }}
              >
                {/* Nivel cualitativo, literal del documento — sin porcentajes. */}
                <span
                  className="inline-block rounded px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide sm:text-xs"
                  style={{ background: tone.border, color: ALERTA_TEXTO[p.prioridad] }}
                >
                  Tendencia: {p.nivel}
                </span>

                <h3 className="mt-3 text-base font-bold leading-snug text-white sm:text-lg">{p.ambito}</h3>

                {p.proyeccion && (
                  <p className="mt-3 text-left text-sm leading-[1.7] text-white/85 sm:text-justify sm:leading-relaxed sm:tracking-[-0.01em]">
                    {p.proyeccion}
                  </p>
                )}
              </div>

              <div
                className="rounded-lg border-l-4 bg-background-elev p-4 sm:p-5"
                style={{ borderColor: tone.border }}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: tone.border }}>
                  Recomendación K2
                </p>
                <p className="mt-1.5 text-left text-sm leading-[1.7] text-white/90 sm:text-justify sm:leading-relaxed sm:tracking-[-0.01em]">
                  {p.recomendacion}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
