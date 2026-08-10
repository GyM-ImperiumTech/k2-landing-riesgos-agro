import { AlertTriangle } from "lucide-react";
import { useK2 } from "@/store/k2Store";

export function TestModeBanner() {
  const cfg = useK2((s) => s.config);
  if (!cfg.modoPruebaActivo) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-accent/40 bg-accent/15 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-accent-foreground no-print">
      <span className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-accent shrink-0" />
        <span className="font-semibold uppercase tracking-wide text-accent-foreground/90">Modo prueba activo</span>
      </span>
      <span className="text-muted-foreground">— Envíos externos bloqueados. Solo simulaciones a la lista blanca interna.</span>
    </div>
  );
}
