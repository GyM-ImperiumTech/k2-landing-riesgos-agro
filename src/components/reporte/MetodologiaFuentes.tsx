import type { MetodologiaReporte } from "@/types/k2";

function Dato({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-[11px] font-bold uppercase tracking-wider text-accent/80">{rotulo}</dt>
      <dd className="mt-1 text-sm text-white/80">{valor}</dd>
    </div>
  );
}

/**
 * 07 · METODOLOGÍA Y FUENTES — cierre metodológico. Deliberadamente discreto:
 * cuerpo chico y gris, sin fondo llamativo, para que respalde el reporte sin
 * competir con el contenido editorial.
 */
export function MetodologiaFuentes({ metodologia }: { metodologia: MetodologiaReporte }) {
  return (
    <div className="mt-5 rounded-lg border border-border/40 p-5 sm:p-6">
      <dl className="grid gap-5 sm:grid-cols-2">
        <Dato rotulo="Fecha de corte" valor={metodologia.fechaCorte} />
        <Dato rotulo="Ventana temporal" valor={metodologia.ventanaTemporal} />
      </dl>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent/80">Tipo de fuentes</p>
          <ul className="mt-2 space-y-1.5">
            {metodologia.tiposFuente.map((f) => (
              <li key={f} className="flex gap-2 text-sm text-white/80">
                <span aria-hidden className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span className="text-justify tracking-[-0.01em]">{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent/80">Criterios metodológicos</p>
          <ul className="mt-2 space-y-1.5">
            {metodologia.criterios.map((c) => (
              <li key={c} className="flex gap-2 text-sm text-white/80">
                <span aria-hidden className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span className="text-justify tracking-[-0.01em]">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 space-y-3 border-t border-border/40 pt-5">
        <p className="text-justify text-xs leading-relaxed tracking-[-0.01em] text-muted-foreground">
          <span className="font-semibold text-white/70">Sobre la Lectura K2: </span>
          {metodologia.notaLecturaK2}
        </p>
        <p className="text-justify text-xs leading-relaxed tracking-[-0.01em] text-muted-foreground">
          <span className="font-semibold text-white/70">Sobre los niveles de riesgo: </span>
          {metodologia.notaNiveles}
        </p>
      </div>
    </div>
  );
}
