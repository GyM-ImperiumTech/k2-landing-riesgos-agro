import { ChevronRight } from "lucide-react";
import type { LecturaRegionalK2 } from "@/types/k2";

/**
 * 02 · LECTURA REGIONAL K2 — interpretación consolidada de las señales de la
 * región: la pregunta, los patrones observados y la secuencia de señales a
 * observar en el mes. Reutiliza el lenguaje visual del reporte (tarjetas de
 * borde tenue sobre fondo elevado, acento cian, texto justificado).
 */
export function LecturaRegional({ lectura }: { lectura: LecturaRegionalK2 }) {
  return (
    <div className="mt-5 px-5 sm:px-7 md:px-10">
      <h3 className="text-center text-lg font-semibold leading-snug text-white sm:text-xl md:text-2xl">
        {lectura.pregunta}
      </h3>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {lectura.patrones.map((p, i) => (
          <article key={p.titulo} className="rounded-lg border border-border/50 bg-background-elev p-5">
            <div className="flex items-center gap-2.5 text-accent">
              <span aria-hidden className="h-px w-6 bg-current opacity-60" />
              <span className="text-xs font-bold tracking-[0.28em]">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h4 className="mt-2.5 text-base font-bold leading-snug text-white sm:text-lg">{p.titulo}</h4>
            {/* Sin justificar: en una columna de ~300px el justificado abre
                huecos muy visibles entre palabras. */}
            <p className="mt-2.5 text-sm leading-relaxed tracking-[-0.01em] text-white/80">
              {p.explicacion}
            </p>
          </article>
        ))}
      </div>

      {lectura.senales.length > 0 && (
        <div className="mt-7 rounded-lg border border-accent/35 bg-accent/[0.06] p-5">
          <p className="eyebrow">Señales a observar este mes</p>
          {/* Secuencia en una sola línea lógica: en pantallas chicas envuelve
              y las flechas siguen indicando el orden de lectura. */}
          <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2">
            {lectura.senales.map((s, i) => (
              <li key={s} className="flex items-center gap-1.5">
                <span className="text-sm font-semibold text-white sm:text-base">{s}</span>
                {i < lectura.senales.length - 1 && (
                  <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-accent" />
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
