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
      {/* Los tres datos cortos van juntos en una fila: antes "Fuentes
          priorizadas" compartía fila con los 7 criterios y dejaba un hueco
          grande debajo. */}
      <dl className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
        <Dato rotulo="Fecha de corte" valor={metodologia.fechaCorte} />
        <Dato rotulo="Ventana temporal" valor={metodologia.ventanaTemporal} />
        <Dato rotulo="Fuentes priorizadas" valor={metodologia.fuentes} />
      </dl>

      {metodologia.criterios && metodologia.criterios.length > 0 && (
        <div className="mt-6 border-t border-border/40 pt-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent/80">Criterios observados</p>
          {/* Los criterios son etiquetas cortas: en varias columnas ocupan el
              ancho completo sin dejar una lista larga y angosta. */}
          <ul className="mt-2.5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {metodologia.criterios.map((c) => (
              <li key={c} className="flex gap-2 text-sm text-white/80">
                <span aria-hidden className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span className="tracking-[-0.01em]">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 space-y-3 border-t border-border/40 pt-5">
        {metodologia.notas.map((n) => (
          <p key={n} className="text-left text-xs leading-[1.7] text-muted-foreground sm:text-justify sm:leading-relaxed sm:tracking-[-0.01em]">
            {n}
          </p>
        ))}
      </div>
    </div>
  );
}
