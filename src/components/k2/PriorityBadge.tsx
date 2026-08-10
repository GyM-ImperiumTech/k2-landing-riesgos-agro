import { cn } from "@/lib/utils";
import type { Priority } from "@/types/k2";
import { priorityLabel } from "@/lib/labels";

const tones: Record<Priority, { cls: string; dot: string }> = {
  P1: { cls: "bg-p1-soft text-p1 border border-p1/30", dot: "bg-p1" },
  P2: { cls: "bg-p2-soft text-p2 border border-p2/30", dot: "bg-p2" },
  P3: { cls: "bg-p3-soft text-p3 border border-p3/40", dot: "bg-p3" },
  P4: { cls: "bg-p4-soft text-muted-foreground border border-p4/30", dot: "bg-p4" },
};

export function PriorityBadge({ p, className }: { p: Priority; className?: string }) {
  const m = tones[p];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold", m.cls, className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", m.dot)} />
      {priorityLabel[p]}
    </span>
  );
}
