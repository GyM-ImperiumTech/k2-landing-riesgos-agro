import { cn } from "@/lib/utils";
import { ZONA_LABEL, ZONA_REGIONES, getZonaByUbicacion } from "@/data/prospectosMineria";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { Priority, ZonaMinera } from "@/types/k2";
import peruMapRaw from "@/assets/peru-map.svg?raw";

// Silueta real del Perú (mapa vectorial por departamento, mismo archivo de
// referencia que la plantilla oficial de reportes). Se inyecta solo el
// contenido interno del SVG — conserva su propio <style> con el fill
// #A9BBC4 — dentro de nuestro propio <svg viewBox="0 0 1200 1200">, para que
// los pines/líneas/etiquetas que dibujamos encima queden en el mismo
// sistema de coordenadas real del mapa.
const PERU_MAP_INNER = peruMapRaw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// Centro real de cada departamento (getBBox() sobre el SVG oficial, en el
// espacio de coordenadas 0–1200 del propio mapa) — ya no son posiciones
// aproximadas a mano.
const REGION_POS: Record<string, { x: number; y: number }> = {
  Tumbes: { x: 235.2, y: 324.4 },
  Piura: { x: 253, y: 403.3 },
  Lambayeque: { x: 278, y: 466.4 },
  Amazonas: { x: 387.7, y: 389.9 },
  Cajamarca: { x: 350.5, y: 455.1 },
  "La Libertad": { x: 371.5, y: 553.2 },

  Áncash: { x: 405.3, y: 634.9 },
  Huánuco: { x: 508.2, y: 635.1 },
  "San Martín": { x: 465.7, y: 504.1 },
  Loreto: { x: 624.1, y: 353 },
  Pasco: { x: 532.6, y: 689.2 },
  Lima: { x: 464, y: 767.8 },
  Callao: { x: 442, y: 790 },
  Junín: { x: 560.4, y: 761.5 },
  Ucayali: { x: 658.4, y: 633.8 },
  Huancavelica: { x: 556, y: 837.2 },
  Ica: { x: 527.3, y: 903.8 },

  Ayacucho: { x: 615.2, y: 884 },
  Apurímac: { x: 672.6, y: 890.3 },
  Cusco: { x: 718.8, y: 851 },
  "Madre de Dios": { x: 809.9, y: 762.6 },
  Arequipa: { x: 673.7, y: 1002.2 },
  Puno: { x: 839.2, y: 957.9 },
  Moquegua: { x: 793.1, y: 1051.6 },
  Tacna: { x: 815.9, y: 1091.2 },
};

// Colores de leyenda fijos por zona: no dependen de --primary (que cambia de
// turquesa a dorado dentro de .k2-landing) para que las 3 zonas se mantengan
// siempre distinguibles entre sí, sin importar el tema en el que se monte el mapa.
const ZONE_COLOR: Record<ZonaMinera, string> = {
  norte: "hsl(181 73% 58%)", // turquesa — estable en ambos temas
  centro: "hsl(var(--gold))", // dorado
  sur: "hsl(262 70% 62%)", // violeta — distinguible de dorado/naranja/rojo de severidad
};

const SIN_PARTICIPACION = "#293D4A";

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
          viewBox="0 0 1200 1200"
          role="img"
          aria-label="Mapa de riesgo nacional del Perú"
          className="h-72 w-full max-w-[260px] shrink-0 self-center sm:self-start overflow-visible"
        >
          <g dangerouslySetInnerHTML={{ __html: PERU_MAP_INNER }} />
          {Object.entries(REGION_POS).map(([nombre, p]) => {
            const z = getZonaByUbicacion(nombre);
            const prioridad = porRegion.get(nombre);
            const isActive = active.some((a) => a === nombre);
            const isUserZone = zona === z;

            if (resaltados && prioridad) {
              const tone = REPORT_SEVERITY[prioridad];
              const lado = p.x < 600 ? -1 : 1;
              const lx = p.x + lado * 130;
              return (
                <g key={nombre}>
                  <line x1={p.x} y1={p.y} x2={lx} y2={p.y} stroke={tone.border} strokeWidth="4" strokeDasharray="9 9" opacity={0.85} />
                  <circle cx={p.x} cy={p.y} r={28} fill={tone.border} stroke={SIN_PARTICIPACION} strokeWidth="3">
                    <title>{nombre} · {priorityLabel[prioridad]}</title>
                  </circle>
                  <text
                    x={lx + lado * 10}
                    y={p.y}
                    textAnchor={lado === -1 ? "end" : "start"}
                    dominantBaseline="middle"
                    fontSize="38"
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
                  <circle cx={p.x} cy={p.y} r={isActive ? 42 : 32} fill="none" stroke={color} strokeWidth="5" opacity={0.5} />
                )}
                <circle cx={p.x} cy={p.y} r={isActive ? 26 : 15} fill={color} opacity={isActive ? 0.95 : 0.45}>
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
