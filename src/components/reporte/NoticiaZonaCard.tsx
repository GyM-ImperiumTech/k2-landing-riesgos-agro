import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

// Tarjeta de noticia con imagen para la sección "¿Qué está pasando a tu
// alrededor?" — título gancho + resumen breve; el detalle completo se abre
// en un popup para no saturar la vista principal.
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

      <Dialog open={abierto} onOpenChange={setAbierto}>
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
          <p className="text-xs text-muted-foreground">Fuente: {noticia.fuente}</p>
        </DialogContent>
      </Dialog>
    </>
  );
}
