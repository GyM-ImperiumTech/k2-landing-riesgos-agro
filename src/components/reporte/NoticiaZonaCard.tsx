import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { NoticiaReporte } from "@/types/k2";

function fmtFecha(fecha: string) {
  return new Date(fecha).toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" });
}

function SeverityTag({ noticia }: { noticia: NoticiaReporte }) {
  const tone = REPORT_SEVERITY[noticia.prioridad];
  return (
    <span
      className="inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
      style={{ border: `1px solid ${tone.border}`, color: tone.border }}
    >
      {priorityLabel[noticia.prioridad]}
    </span>
  );
}

// Envuelve la palabra/frase clave del titular en un <span> de acento —
// el resto del texto queda igual. Sin coincidencia, devuelve el texto tal cual.
function tituloConResaltado(titulo: string, palabraClave?: string) {
  if (!palabraClave) return titulo;
  const i = titulo.toLowerCase().indexOf(palabraClave.toLowerCase());
  if (i === -1) return titulo;
  return (
    <>
      {titulo.slice(0, i)}
      <span className="text-accent">{titulo.slice(i, i + palabraClave.length)}</span>
      {titulo.slice(i + palabraClave.length)}
    </>
  );
}

function NoticiaDialog({ noticia, open, onOpenChange }: { noticia: NoticiaReporte; open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="k2-landing max-w-lg bg-background text-foreground border-border/60">
        {noticia.imagen && (
          <div className="-mx-6 -mt-6 mb-2 aspect-[16/9] overflow-hidden">
            <img src={noticia.imagen} alt="" className="h-full w-full object-cover grayscale-[35%]" />
          </div>
        )}
        <DialogHeader>
          <div className="flex items-center gap-2">
            <SeverityTag noticia={noticia} />
            <span className="text-xs text-muted-foreground">
              {fmtFecha(noticia.fecha)}{noticia.region ? ` · ${noticia.region}` : ""}
            </span>
          </div>
          <DialogTitle className="text-lg text-white">{noticia.titulo}</DialogTitle>
        </DialogHeader>
        <p className="text-sm leading-relaxed text-white/90">{noticia.resumen}</p>
        {noticia.detalle && <p className="text-sm leading-relaxed text-white/75">{noticia.detalle}</p>}
        <p className="text-xs text-muted-foreground">Fuente: {noticia.fuente}</p>
      </DialogContent>
    </Dialog>
  );
}

// Tarjeta compacta con imagen — usada en grillas de 2-3 columnas.
export function NoticiaZonaCard({ noticia }: { noticia: NoticiaReporte }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="group block w-full overflow-hidden rounded-lg border border-border/40 bg-card text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-accent/40"
      >
        {noticia.imagen && (
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={noticia.imagen}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover grayscale-[35%] transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/10 to-transparent" />
            <div className="absolute left-3 top-3"><SeverityTag noticia={noticia} /></div>
          </div>
        )}
        <div className="p-3.5">
          <h3 className="text-sm font-semibold leading-snug text-white">{noticia.titulo}</h3>
          <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{noticia.resumen}</p>
          <span className="mt-2 inline-block text-xs font-medium text-accent group-hover:underline">Ver más →</span>
        </div>
      </button>

      <NoticiaDialog noticia={noticia} open={abierto} onOpenChange={setAbierto} />
    </>
  );
}

// Tarjeta con foto de fondo a todo el cuadro — pensada para "a nivel
// mundial": titular grande sobre la imagen, con una palabra clave resaltada
// en acento, degradado inferior para que el texto resalte y un botón
// píldora que abre el detalle completo.
export function NoticiaMundialCard({ noticia }: { noticia: NoticiaReporte }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border/40">
        {noticia.imagen && (
          <img src={noticia.imagen} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10" />

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5">
          <h3 className="text-xl font-extrabold uppercase leading-[1.1] text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]">
            {tituloConResaltado(noticia.titulo, noticia.palabraClave)}
          </h3>
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="inline-flex w-fit items-center rounded-full bg-accent px-4 py-1.5 text-[11px] font-bold uppercase tracking-wide text-background transition-transform hover:scale-105"
          >
            Ver más
          </button>
        </div>
      </div>

      <NoticiaDialog noticia={noticia} open={abierto} onOpenChange={setAbierto} />
    </>
  );
}

// Bloque a todo el ancho, imagen + panel de texto alternando de lado —
// pensado para las secciones "a tu alrededor" / "a nivel mundial", donde
// cada noticia debe leerse con más peso, no como una tarjeta pequeña.
export function NoticiaZonaBloque({ noticia, index }: { noticia: NoticiaReporte; index: number }) {
  const [abierto, setAbierto] = useState(false);
  const invertido = index % 2 === 1;

  return (
    <>
      <div className={cn("flex flex-col md:min-h-[260px] md:flex-row", invertido && "md:flex-row-reverse")}>
        {noticia.imagen && (
          <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-auto md:w-1/2">
            <img src={noticia.imagen} alt="" loading="lazy" className="h-full w-full object-cover grayscale-[35%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent md:hidden" />
          </div>
        )}
        <div className="flex w-full flex-col justify-center gap-3 bg-background-elev p-6 md:w-1/2 md:p-10">
          <div className="flex items-center gap-2.5">
            <SeverityTag noticia={noticia} />
            <span className="text-xs text-muted-foreground">
              {fmtFecha(noticia.fecha)}{noticia.region ? ` · ${noticia.region}` : ""}
            </span>
          </div>
          <h3 className="text-xl font-bold leading-snug text-white md:text-2xl">{noticia.titulo}</h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{noticia.resumen}</p>
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="group mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-accent"
          >
            Ver más
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      <NoticiaDialog noticia={noticia} open={abierto} onOpenChange={setAbierto} />
    </>
  );
}
