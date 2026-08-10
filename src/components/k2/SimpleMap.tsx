import { cn } from "@/lib/utils";

// Mapa abstracto del Perú con marcadores por región (SVG propio, sin librerías externas).
const regiones: Record<string, { x: number; y: number }> = {
  Tumbes: { x: 30, y: 18 }, Piura: { x: 38, y: 30 }, Lambayeque: { x: 45, y: 40 },
  "La Libertad": { x: 55, y: 52 }, Cajamarca: { x: 60, y: 42 }, Ancash: { x: 65, y: 60 },
  Lima: { x: 78, y: 78 }, Callao: { x: 76, y: 80 }, Ica: { x: 90, y: 100 },
  Arequipa: { x: 130, y: 130 }, Moquegua: { x: 145, y: 140 }, Tacna: { x: 152, y: 150 },
  Cusco: { x: 135, y: 100 }, Puno: { x: 160, y: 120 }, Junín: { x: 105, y: 85 },
  Nacional: { x: 100, y: 90 },
};

export function SimpleMap({ active = [], className }: { active?: string[]; className?: string }) {
  return (
    <div className={cn("relative rounded-md border bg-muted/30 p-3", className)}>
      <svg viewBox="0 0 200 200" className="h-full w-full">
        {/* Silueta abstracta */}
        <path
          d="M40,20 L70,15 L90,30 L100,55 L120,70 L150,85 L170,120 L160,160 L130,180 L95,175 L70,155 L55,120 L45,90 L35,55 Z"
          fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.8"
        />
        {Object.entries(regiones).map(([nombre, p]) => {
          const isActive = active.some((a) => a.toLowerCase() === nombre.toLowerCase());
          return (
            <g key={nombre}>
              <circle cx={p.x} cy={p.y} r={isActive ? 3.5 : 1.8}
                fill={isActive ? "hsl(var(--destructive))" : "hsl(var(--muted-foreground))"}
                opacity={isActive ? 0.9 : 0.5} />
              {isActive && (
                <text x={p.x + 5} y={p.y + 2} fontSize="5" fill="hsl(var(--foreground))" fontWeight="600">
                  {nombre}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
