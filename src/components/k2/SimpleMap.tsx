import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { ZONA_LABEL, ZONA_REGIONES, getZonaByUbicacion } from "@/data/prospectosMineria";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { Priority, ZonaMinera } from "@/types/k2";
import peruMapRaw from "@/assets/peru-map.svg?raw";

// id de cada <path> en el SVG oficial, por nombre de departamento (tal como
// aparecen en REGION_POS) — para poder pintar el departamento exacto en el
// color de severidad que le corresponde, no solo un pin encima.
const SVG_ID_POR_NOMBRE: Record<string, string> = {
  Tumbes: "tumbes",
  Piura: "piura",
  Lambayeque: "lambayeque",
  Amazonas: "amazonas",
  Cajamarca: "cajamarca",
  "La Libertad": "la_x5F_libertad",
  Áncash: "ancash",
  Huánuco: "huanuco",
  "San Martín": "san_x5F_martin",
  Loreto: "loreto",
  Pasco: "pasco",
  Lima: "lima",
  Junín: "junin",
  Ucayali: "ucayali",
  Huancavelica: "huancavelica",
  Ica: "ica",
  Ayacucho: "ayacucho",
  Apurímac: "apurimac",
  Cusco: "cusco",
  "Madre de Dios": "madre_x5F_de_x5F_dios",
  Arequipa: "arequipa",
  Puno: "puno",
  Moquegua: "moquegua",
  Tacna: "tacna",
};

// Silueta real del Perú (mapa vectorial por departamento, mismo archivo de
// referencia que la plantilla oficial de reportes). Se inyecta solo el
// contenido interno del SVG — conserva su propio <style> con el fill
// #A9BBC4 — dentro de nuestro propio <svg>, para que pines/líneas/cajas que
// dibujamos encima queden en el mismo sistema de coordenadas real del mapa.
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

// Geometría del modo "infografía nacional": el lienzo se extiende por los 4
// costados del mapa (0–1200) para alojar las cajas de callout distribuidas
// armónicamente alrededor — no solo a izquierda/derecha — igual que la
// plantilla oficial de reportes.
const MAP_BOTTOM = 1200;
const BOX_W = 320;
const BOX_H = 175;
// Margen justo lo necesario para alojar la caja + un respiro corto hacia el
// mapa — antes sobraba demasiado espacio muerto entre las cajas y la silueta.
const SIDE_MARGIN = BOX_W + 40;
const TOP_MARGIN = BOX_H + 40;
const BOTTOM_MARGIN = BOX_H + 40;
const VB_X = -SIDE_MARGIN;
const VB_Y = -TOP_MARGIN;
const VB_W = 1200 + SIDE_MARGIN * 2;
const VB_H = TOP_MARGIN + MAP_BOTTOM + BOTTOM_MARGIN;
const ROW_GAP = 32;
const TRUNK_OFFSET = 50;

export type ResaltadoMapa = { region: string; prioridad: Priority; titulo?: string; zona: ZonaMinera };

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
  if (resaltados) {
    return <MapaInfografia resaltados={resaltados} zona={zona} className={className} />;
  }

  return (
    <div className={cn("rounded-lg border border-border/60 bg-card p-4", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <svg
          viewBox="0 0 1200 1200"
          role="img"
          aria-label="Mapa de riesgo por zona minera"
          className="h-72 w-full max-w-[260px] shrink-0 self-center sm:self-start overflow-visible"
        >
          <g dangerouslySetInnerHTML={{ __html: PERU_MAP_INNER }} />
          {Object.entries(REGION_POS).map(([nombre, p]) => {
            const z = getZonaByUbicacion(nombre);
            const isActive = active.some((a) => a === nombre);
            const isUserZone = zona === z;
            const color = ZONE_COLOR[z];
            return (
              <g key={nombre}>
                {isUserZone && (
                  <circle cx={p.x} cy={p.y} r={isActive ? 42 : 32} fill="none" stroke={color} strokeWidth="5" opacity={0.5} />
                )}
                <circle cx={p.x} cy={p.y} r={isActive ? 26 : 15} fill={color} opacity={isActive ? 0.95 : 0.45}>
                  <title>{nombre} · {ZONA_LABEL[z]}</title>
                </circle>
              </g>
            );
          })}
        </svg>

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
      </div>
    </div>
  );
}

// Modo "infografía": pines blancos sobre el mapa + cajas de callout con
// borde punteado por severidad + línea guía en ángulo recto + leyenda de 5
// niveles, todo dentro del mismo lienzo — como la plantilla oficial.
type ResaltadoConPos = ResaltadoMapa & { p: { x: number; y: number } };
type Lado = "top" | "bottom" | "left" | "right";
type Callout = ResaltadoConPos & { lado: Lado; boxX: number; boxY: number };

// Distribuye cada callout alrededor del mapa según su zona — norte arriba,
// sur abajo, centro a los costados — en vez de amontonarlos solo a izquierda
// y derecha, para que el conjunto se vea proporcional en las 4 direcciones.
function distribuirCallouts(resaltados: ResaltadoMapa[]): Callout[] {
  const top: ResaltadoConPos[] = [];
  const bottom: ResaltadoConPos[] = [];
  const left: ResaltadoConPos[] = [];
  const right: ResaltadoConPos[] = [];
  let siguienteLadoCentro: "left" | "right" = "left";

  for (const r of resaltados) {
    const p = REGION_POS[r.region];
    if (!p) continue;
    const item = { ...r, p };
    if (r.zona === "norte") top.push(item);
    else if (r.zona === "sur") bottom.push(item);
    else {
      (siguienteLadoCentro === "left" ? left : right).push(item);
      siguienteLadoCentro = siguienteLadoCentro === "left" ? "right" : "left";
    }
  }

  const callouts: Callout[] = [];

  // arriba / abajo: fila horizontal centrada sobre el ancho del mapa (0–1200)
  const filaHorizontal = (items: ResaltadoConPos[], boxY: number, lado: Lado) => {
    const totalW = items.length * BOX_W + (items.length - 1) * ROW_GAP;
    const startX = 600 - totalW / 2;
    items.forEach((item, i) => {
      callouts.push({ ...item, lado, boxX: startX + i * (BOX_W + ROW_GAP), boxY });
    });
  };
  filaHorizontal(top, VB_Y + 20, "top");
  filaHorizontal(bottom, MAP_BOTTOM + BOTTOM_MARGIN - BOX_H - 20, "bottom");

  // izquierda / derecha: columna vertical centrada en la altura del mapa
  const columnaVertical = (items: ResaltadoConPos[], boxX: number, lado: Lado) => {
    const totalH = items.length * BOX_H + (items.length - 1) * ROW_GAP;
    const startY = MAP_BOTTOM / 2 - totalH / 2;
    items.forEach((item, i) => {
      callouts.push({ ...item, lado, boxX, boxY: startY + i * (BOX_H + ROW_GAP) });
    });
  };
  columnaVertical(left, VB_X + 20, "left");
  columnaVertical(right, 1200 + SIDE_MARGIN - BOX_W - 20, "right");

  return callouts;
}

function calloutPath(c: Callout): string {
  const { p, lado, boxX, boxY } = c;
  if (lado === "top") {
    const boxCx = boxX + BOX_W / 2;
    const boxBottom = boxY + BOX_H;
    const trunkY = boxBottom + (0 - boxBottom) / 2;
    return `M ${p.x},${p.y} L ${p.x},${trunkY} L ${boxCx},${trunkY} L ${boxCx},${boxBottom}`;
  }
  if (lado === "bottom") {
    const boxCx = boxX + BOX_W / 2;
    const trunkY = MAP_BOTTOM + (boxY - MAP_BOTTOM) / 2;
    return `M ${p.x},${p.y} L ${p.x},${trunkY} L ${boxCx},${trunkY} L ${boxCx},${boxY}`;
  }
  const boxCy = boxY + BOX_H / 2;
  const trunkX = lado === "left" ? -TRUNK_OFFSET : 1200 + TRUNK_OFFSET;
  const boxEdgeX = lado === "left" ? boxX + BOX_W : boxX;
  return `M ${p.x},${p.y} L ${trunkX},${p.y} L ${trunkX},${boxCy} L ${boxEdgeX},${boxCy}`;
}

function MapaInfografia({
  resaltados,
  zona,
  className,
}: {
  resaltados: ResaltadoMapa[];
  zona?: ZonaMinera;
  className?: string;
}) {
  const callouts = useMemo(() => distribuirCallouts(resaltados), [resaltados]);

  // Pinta cada departamento destacado con el color de severidad que le
  // corresponde (borde de su caja), en vez de dejar todo el mapa en el
  // mismo gris-azulado — igual que la plantilla de referencia.
  const mapaConColor = useMemo(() => {
    let html = PERU_MAP_INNER;
    for (const r of resaltados) {
      const svgId = SVG_ID_POR_NOMBRE[r.region];
      if (!svgId) continue;
      const tone = REPORT_SEVERITY[r.prioridad];
      html = html.replace(
        new RegExp(`(<path id="${svgId}"[^>]*?)(/>|>)`),
        `$1 style="fill:${tone.border};opacity:0.9;"$2`,
      );
    }
    return html;
  }, [resaltados]);

  const legendaRight = callouts.find((c) => c.lado === "right");
  const legendX = legendaRight ? legendaRight.boxX : 1200 + SIDE_MARGIN - BOX_W - 20;
  const legendY = legendaRight ? legendaRight.boxY + BOX_H + 50 : MAP_BOTTOM / 2 - 110;

  return (
    <div className={cn("rounded-lg bg-black p-3 md:p-6", className)}>
      <svg
        viewBox={`${VB_X} ${VB_Y} ${VB_W} ${VB_H}`}
        role="img"
        aria-label="Mapa de riesgo nacional del Perú"
        className="w-full"
        style={{ aspectRatio: `${VB_W} / ${VB_H}` }}
      >
        <g dangerouslySetInnerHTML={{ __html: mapaConColor }} />

        {/* callouts con línea guía en ángulo recto, distribuidos por zona */}
        {callouts.map((c) => {
          const tone = REPORT_SEVERITY[c.prioridad];
          return (
            <g key={c.region}>
              <path d={calloutPath(c)} fill="none" stroke="#E7ECEE" strokeWidth="2.5" strokeDasharray="7 7" opacity={0.85} />
              <circle cx={c.p.x} cy={c.p.y} r={13} fill="#F4F7F7" stroke={SIN_PARTICIPACION} strokeWidth="3.5">
                <title>{c.region}</title>
              </circle>

              <foreignObject x={c.boxX} y={c.boxY} width={BOX_W} height={BOX_H}>
                {/* eslint-disable-next-line react/no-unknown-property */}
                <div
                  xmlns="http://www.w3.org/1999/xhtml"
                  style={{
                    width: "100%",
                    height: "100%",
                    boxSizing: "border-box",
                    borderRadius: 10,
                    border: `3px dashed ${tone.border}`,
                    background: "#0E1516",
                    padding: "14px 16px",
                    overflow: "hidden",
                    fontFamily: "inherit",
                  }}
                >
                  <div style={{ color: tone.border, fontWeight: 800, fontSize: 26, lineHeight: 1.15, marginBottom: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {c.region}
                  </div>
                  <div
                    style={{
                      color: "#F4F7F7",
                      fontSize: 19,
                      lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 4,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {c.titulo}
                  </div>
                </div>
              </foreignObject>
            </g>
          );
        })}

        {/* leyenda, dentro del mismo lienzo, como en la plantilla oficial */}
        <foreignObject x={legendX} y={legendY} width={BOX_W} height={230}>
          {/* eslint-disable-next-line react/no-unknown-property */}
          <div xmlns="http://www.w3.org/1999/xhtml" style={{ fontFamily: "inherit" }}>
            <div style={{ color: "#93A3A6", fontSize: 17, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>
              Nivel de riesgo
            </div>
            <LegendRowsHtml />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}

function LegendRowsHtml() {
  const rows: { color: string; label: string }[] = [
    { color: REPORT_SEVERITY.P4.border, label: "Bajo" },
    { color: REPORT_SEVERITY.P3.border, label: "Medio" },
    { color: REPORT_SEVERITY.P2.border, label: "Alto" },
    { color: REPORT_SEVERITY.P1.border, label: "Crítico" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 24, height: 24, borderRadius: 6, background: r.color, flexShrink: 0 }} />
          <span style={{ color: "#C7D0D3", fontSize: 24, fontWeight: 600 }}>{r.label}</span>
        </div>
      ))}
    </div>
  );
}
