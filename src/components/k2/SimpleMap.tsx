import { cn } from "@/lib/utils";
import { ZONA_LABEL, ZONA_REGIONES, getZonaByUbicacion } from "@/data/prospectosMineria";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { Priority, ZonaMinera } from "@/types/k2";

// Mapa abstracto del Perú con marcadores por región (SVG propio, sin librerías externas).
// Posiciones aproximadas (no catastrales) ordenadas de norte a sur.
const REGION_POS: Record<string, { x: number; y: number }> = {
  Tumbes: { x: 40, y: 10 },
  Piura: { x: 33, y: 34 },
  Lambayeque: { x: 44, y: 55 },
  Amazonas: { x: 92, y: 48 },
  Cajamarca: { x: 55, y: 75 },
  "La Libertad": { x: 48, y: 96 },

  Áncash: { x: 55, y: 116 },
  Huánuco: { x: 76, y: 120 },
  "San Martín": { x: 112, y: 98 },
  Loreto: { x: 152, y: 66 },
  Pasco: { x: 75, y: 140 },
  Lima: { x: 54, y: 156 },
  Callao: { x: 46, y: 159 },
  Junín: { x: 80, y: 160 },
  Ucayali: { x: 142, y: 150 },
  Huancavelica: { x: 64, y: 186 },
  Ica: { x: 53, y: 206 },

  Ayacucho: { x: 75, y: 210 },
  Apurímac: { x: 90, y: 220 },
  Cusco: { x: 116, y: 214 },
  "Madre de Dios": { x: 156, y: 198 },
  Arequipa: { x: 69, y: 246 },
  Puno: { x: 121, y: 246 },
  Moquegua: { x: 75, y: 276 },
  Tacna: { x: 80, y: 296 },
};

// Colores de leyenda fijos por zona: no dependen de --primary (que cambia de
// turquesa a dorado dentro de .k2-landing) para que las 3 zonas se mantengan
// siempre distinguibles entre sí, sin importar el tema en el que se monte el mapa.
const ZONE_COLOR: Record<ZonaMinera, string> = {
  norte: "hsl(181 73% 58%)", // turquesa — estable en ambos temas
  centro: "hsl(var(--gold))", // dorado
  sur: "hsl(262 70% 62%)", // violeta — distinguible de dorado/naranja/rojo de severidad
};

// Mismo tono de silueta que la plantilla oficial de reportes (gris-azulado
// claro sobre fondo oscuro), muestreado del PDF.
const SILUETA_FILL = "#A9BBC4";
const SIN_PARTICIPACION = "#293D4A";

const PERU_SILHOUETTE =
  "M62,8 L90,4 L108,18 L102,44 L128,54 L154,78 L166,118 L150,148 L166,180 L150,210 L138,242 L118,256 L108,282 L92,302 L78,312 L68,290 L54,258 L48,228 L38,188 L34,148 L44,108 L34,68 L44,32 Z";

export type ResaltadoMapa = { region: string; prioridad: Priority };

export function SimpleMap({
  active = [],
  zona,
  resaltados,
  className,
}: {
  active?: string[];
  zona?: ZonaMinera;
  resaltados?: ResaltadoMapa[];
  className?: string;
}) {
  const porRegion = new Map(resaltados?.map((r) => [r.region, r.prioridad]));

  return (
    <div className={cn("rounded-lg border border-border/60 bg-card p-4", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <svg
          viewBox="0 0 200 320"
          role="img"
          aria-label="Mapa de riesgo nacional por zona minera"
          className="h-72 w-full max-w-[220px] shrink-0 self-center sm:self-start overflow-visible"
        >
          <path d={PERU_SILHOUETTE} fill={SILUETA_FILL} stroke="hsl(var(--border))" strokeWidth="1" opacity={0.92} />
          {Object.entries(REGION_POS).map(([nombre, p]) => {
            const z = getZonaByUbicacion(nombre);
            const prioridad = porRegion.get(nombre);
            const isActive = active.some((a) => a === nombre);
            const isUserZone = zona === z;

            if (resaltados && prioridad) {
              const tone = REPORT_SEVERITY[prioridad];
              const lado = p.x < 100 ? -1 : 1;
              const lx = p.x + lado * 22;
              return (
                <g key={nombre}>
                  <line x1={p.x} y1={p.y} x2={lx} y2={p.y} stroke={tone.border} strokeWidth="0.8" strokeDasharray="1.5 1.5" opacity={0.85} />
                  <circle cx={p.x} cy={p.y} r={5} fill={tone.border} stroke={SIN_PARTICIPACION} strokeWidth="0.6">
                    <title>{nombre} · {priorityLabel[prioridad]}</title>
                  </circle>
                  <text
                    x={lx + lado * 1.5}
                    y={p.y}
                    textAnchor={lado === -1 ? "end" : "start"}
                    dominantBaseline="middle"
                    fontSize="6.2"
                    fontWeight={700}
                    fill={tone.border}
                  >
                    {nombre}
                  </text>
                </g>
              );
            }

            const color = resaltados ? SIN_PARTICIPACION : ZONE_COLOR[z];
            return (
              <g key={nombre}>
                {isUserZone && !resaltados && (
                  <circle cx={p.x} cy={p.y} r={isActive ? 7 : 5} fill="none" stroke={color} strokeWidth="1" opacity={0.5} />
                )}
                <circle cx={p.x} cy={p.y} r={isActive ? 4.2 : 2.4} fill={color} opacity={isActive ? 0.95 : 0.45}>
                  <title>{nombre} · {ZONA_LABEL[z]}</title>
                </circle>
              </g>
            );
          })}
        </svg>

        {resaltados ? (
          <div className="flex-1 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nivel de riesgo</div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              <LegendSwatch color={SIN_PARTICIPACION} label="Sin participación" />
              <LegendSwatch color={REPORT_SEVERITY.P4.border} label="Nivel bajo" />
              <LegendSwatch color={REPORT_SEVERITY.P3.border} label="Nivel medio" />
              <LegendSwatch color={REPORT_SEVERITY.P2.border} label="Nivel alto" />
              <LegendSwatch color={REPORT_SEVERITY.P1.border} label="Nivel crítico" />
            </div>
          </div>
        ) : (
          <div className="grid flex-1 gap-2 sm:grid-cols-3">
            {(Object.keys(ZONA_LABEL) as ZonaMinera[]).map((z) => (
              <div
                key={z}
                className={cn(
                  "rounded-md border p-2.5 text-xs",
                  z === zona ? "border-primary/50 bg-primary/5" : "border-border/60 bg-background/40",
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: ZONE_COLOR[z] }} />
                  {ZONA_LABEL[z]}
                  {z === zona && <span className="text-primary">· su zona</span>}
                </div>
                <div className="mt-1 text-muted-foreground">{ZONA_REGIONES[z].join(", ")}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}
