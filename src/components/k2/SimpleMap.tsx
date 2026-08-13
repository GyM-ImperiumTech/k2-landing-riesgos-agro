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

// Geometría del modo "infografía nacional": el lienzo se extiende a los
// costados del mapa (0–1200) para alojar las cajas de callout, igual que la
// plantilla oficial de reportes.
const MARGIN = 460;
const VB_X = -MARGIN;
const VB_Y = -20;
const VB_W = 1200 + MARGIN * 2;
const VB_H = 1240;
const BOX_W = 420;
const BOX_H = 190;
const SLOT_GAP = 40;
const TRUNK_OFFSET = 80;

export type ResaltadoMapa = { region: string; prioridad: Priority; titulo?: string };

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
function MapaInfografia({
  resaltados,
  zona,
  className,
}: {
  resaltados: ResaltadoMapa[];
  zona?: ZonaMinera;
  className?: string;
}) {
  const porRegion = new Map(resaltados.map((r) => [r.region, r]));

  const izquierda: (ResaltadoMapa & { p: { x: number; y: number } })[] = [];
  const derecha: (ResaltadoMapa & { p: { x: number; y: number } })[] = [];
  for (const r of resaltados) {
    const p = REGION_POS[r.region];
    if (!p) continue;
    (p.x < 600 ? izquierda : derecha).push({ ...r, p });
  }

  const slotY = (i: number) => 20 + i * (BOX_H + SLOT_GAP);
  const legendTop = Math.max(20 + derecha.length * (BOX_H + SLOT_GAP), 40);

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

  return (
    <div className={cn("rounded-lg bg-black p-3 md:p-6", className)}>
      <svg
        viewBox={`${VB_X} ${VB_Y} ${VB_W} ${VB_H}`}
        role="img"
        aria-label="Mapa de riesgo nacional del Perú"
        className="w-full aspect-[2120/1240]"
      >
        <g dangerouslySetInnerHTML={{ __html: mapaConColor }} />

        {/* puntos sin actividad destacada: marcador tenue neutro */}
        {Object.entries(REGION_POS).map(([nombre, p]) => {
          if (porRegion.has(nombre)) return null;
          return (
            <circle key={nombre} cx={p.x} cy={p.y} r={13} fill={SIN_PARTICIPACION} opacity={0.5}>
              <title>{nombre}</title>
            </circle>
          );
        })}

        {/* callouts con línea guía en ángulo recto */}
        {[...izquierda, ...derecha].map((r, idxGlobal) => {
          const lado: 1 | -1 = izquierda.includes(r) ? -1 : 1;
          const idx = lado === -1 ? izquierda.indexOf(r) : derecha.indexOf(r);
          const tone = REPORT_SEVERITY[r.prioridad];
          const boxX = lado === -1 ? -MARGIN + 20 : 1220;
          const boxY = slotY(idx);
          const boxCy = boxY + BOX_H / 2;
          const trunkX = lado === -1 ? -TRUNK_OFFSET : 1200 + TRUNK_OFFSET;
          const boxEdgeX = lado === -1 ? boxX + BOX_W : boxX;
          const path = `M ${r.p.x},${r.p.y} L ${trunkX},${r.p.y} L ${trunkX},${boxCy} L ${boxEdgeX},${boxCy}`;

          return (
            <g key={`${r.region}-${idxGlobal}`}>
              <path d={path} fill="none" stroke="#E7ECEE" strokeWidth="2.5" strokeDasharray="8 8" opacity={0.8} />
              <circle cx={r.p.x} cy={r.p.y} r={16} fill="#F4F7F7" stroke={SIN_PARTICIPACION} strokeWidth="4">
                <title>{r.region}</title>
              </circle>

              <foreignObject x={boxX} y={boxY} width={BOX_W} height={BOX_H}>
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
                    padding: "12px 16px",
                    overflow: "hidden",
                    fontFamily: "inherit",
                  }}
                >
                  <div style={{ color: tone.border, fontWeight: 800, fontSize: 27, lineHeight: 1.15, marginBottom: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {r.region}
                  </div>
                  <div
                    style={{
                      color: "#F4F7F7",
                      fontSize: 21,
                      lineHeight: 1.3,
                      display: "-webkit-box",
                      WebkitLineClamp: 4,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {r.titulo}
                  </div>
                </div>
              </foreignObject>
            </g>
          );
        })}

        {/* leyenda, dentro del mismo lienzo, como en la plantilla oficial */}
        <foreignObject x={1220} y={legendTop} width={BOX_W} height={340}>
          {/* eslint-disable-next-line react/no-unknown-property */}
          <div xmlns="http://www.w3.org/1999/xhtml" style={{ fontFamily: "inherit" }}>
            <div style={{ color: "#93A3A6", fontSize: 20, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 14 }}>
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
    { color: SIN_PARTICIPACION, label: "Sin participación" },
    { color: REPORT_SEVERITY.P4.border, label: "Nivel bajo" },
    { color: REPORT_SEVERITY.P3.border, label: "Nivel medio" },
    { color: REPORT_SEVERITY.P2.border, label: "Nivel alto" },
    { color: REPORT_SEVERITY.P1.border, label: "Nivel crítico" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {rows.map((r) => (
        <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 20, height: 20, borderRadius: 5, background: r.color, flexShrink: 0 }} />
          <span style={{ color: "#C7D0D3", fontSize: 22 }}>{r.label}</span>
        </div>
      ))}
    </div>
  );
}
