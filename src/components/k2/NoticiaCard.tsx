import { ExternalLink } from "lucide-react";
import { PriorityBadge } from "@/components/k2/PriorityBadge";
import type { NoticiaReporte } from "@/types/k2";

export function NoticiaCard({ noticia }: { noticia: NoticiaReporte }) {
  return (
    <div className="rounded-md border bg-card p-3 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-semibold leading-snug">{noticia.titulo}</div>
        <PriorityBadge p={noticia.prioridad} className="shrink-0" />
      </div>
      <p className="text-sm text-muted-foreground">{noticia.resumen}</p>
      <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5">
        <span>
          {noticia.fuente} · {new Date(noticia.fecha).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" })}
          {noticia.region ? ` · ${noticia.region}` : ""}
        </span>
        {noticia.url && (
          <a href={noticia.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
            Ver fuente <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}
