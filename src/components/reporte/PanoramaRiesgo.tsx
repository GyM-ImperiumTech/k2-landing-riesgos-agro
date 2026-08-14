import type { PanoramaRiesgoZona, TextoSegmento } from "@/types/k2";

// Pinta en cian los fragmentos marcados como `destacado` — las cifras y
// frases clave del párrafo, igual que en la plantilla oficial.
function Parrafo({ segmentos, className }: { segmentos: TextoSegmento[]; className?: string }) {
  return (
    <p className={className}>
      {segmentos.map((s, i) =>
        s.destacado ? (
          <span key={i} className="font-bold text-accent">{s.texto}</span>
        ) : (
          <span key={i}>{s.texto}</span>
        ),
      )}
    </p>
  );
}

// Sección de apertura del reporte: resumen ejecutivo a la izquierda y la
// noticia más relevante del periodo (foto + pie) a la derecha.
export function PanoramaRiesgo({ panorama }: { panorama: PanoramaRiesgoZona }) {
  return (
    <section className="k2-fade-up grid items-start gap-6 md:grid-cols-2 md:gap-8">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-accent md:text-4xl">Panorama de Riesgo</h2>

        <Parrafo segmentos={panorama.intro} className="mt-4 text-justify tracking-[-0.01em] text-base leading-relaxed text-white md:text-lg" />

        <ul className="mt-4 space-y-2.5">
          {panorama.factores.map((f) => (
            <li key={f} className="flex gap-2.5 text-base leading-relaxed text-white md:text-lg">
              <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
              <span className="text-justify tracking-[-0.01em]">{f}</span>
            </li>
          ))}
        </ul>

        <Parrafo segmentos={panorama.cierre} className="mt-5 text-justify tracking-[-0.01em] text-base leading-relaxed text-white md:text-lg" />
      </div>

      <figure className="m-0">
        <img
          src={panorama.destacada.imagen}
          alt=""
          className="aspect-[4/3] w-full rounded-md object-cover"
        />
        <figcaption className="mt-2.5">
          <div className="text-sm font-semibold text-accent">
            {panorama.destacada.lugar} · {panorama.destacada.fecha}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{panorama.destacada.pie}</p>
        </figcaption>
      </figure>
    </section>
  );
}
