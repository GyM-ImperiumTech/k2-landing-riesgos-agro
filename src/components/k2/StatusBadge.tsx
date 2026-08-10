import { cn } from "@/lib/utils";
import { estadoReporteLabel } from "@/lib/labels";

const map: Record<string, string> = {
  detectado: "bg-muted text-muted-foreground border-border",
  clasificado: "bg-info/10 text-info border-info/30",
  listo: "bg-success/10 text-success border-success/30",
  enviado: "bg-primary/10 text-primary border-primary/20",
  archivado: "bg-muted text-muted-foreground border-border opacity-70",
  borrador: "bg-muted text-muted-foreground border-border",
  en_edicion: "bg-info/10 text-info border-info/30",
  en_revision: "bg-info/10 text-info border-info/30",
  cambios_solicitados: "bg-warning/10 text-warning border-warning/30",
  aprobado: "bg-success/10 text-success border-success/30",
  programado: "bg-accent/15 text-accent-foreground border-accent/40",
  activo: "bg-success/10 text-success border-success/30",
  pausado: "bg-warning/10 text-warning border-warning/30",
  en_prueba: "bg-warning/10 text-warning border-warning/30",
  activa: "bg-success/10 text-success border-success/30",
  pausada: "bg-warning/10 text-warning border-warning/30",
  descartada: "bg-muted text-muted-foreground border-border",
  confirmado: "bg-success/10 text-success border-success/30",
  en_desarrollo: "bg-warning/10 text-warning border-warning/30",
  actualizacion_pendiente: "bg-info/10 text-info border-info/30",
  resuelto: "bg-muted text-muted-foreground border-border",
  baja: "bg-destructive/10 text-destructive border-destructive/30",
  pendiente: "bg-info/10 text-info border-info/30",
};

export function StatusBadge({ status }: { status: string }) {
  const label = estadoReporteLabel[status] ?? status.replace(/_/g, " ");
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize", map[status] ?? "bg-muted text-muted-foreground border-border")}>
      {label}
    </span>
  );
}
