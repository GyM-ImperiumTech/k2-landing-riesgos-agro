import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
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

// Recorte real de la silueta (getBBox() sobre el grupo de paths, con un
// margen de aire) en vez del cuadrado completo 0–1200: el Perú es angosto y
// alargado, así que un viewBox cuadrado dejaba enormes esquinas negras
// vacías (arriba-derecha y abajo-izquierda) cuando la columna del mapa se
// mostraba ancha — eso, no los márgenes de las cajas, era el verdadero
// origen del "espacio vacío" en el modo infografía.
const MAPA_VB = { x: 150, y: 80, w: 800, h: 1090 };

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

// Modo "infografía": las cajas de callout y la leyenda ahora son HTML real
// (texto en px fijos, no unidades de un viewBox SVG) para que su tamaño de
// lectura no dependa de a qué ancho se termine renderizando el mapa — antes,
// al vivir dentro del mismo <svg> que la silueta, el texto se achicaba junto
// con todo lo demás en pantallas donde el contenedor no llegaba a ocupar el
// viewBox completo. Las líneas guía en ángulo recto se recalculan con
// getBoundingClientRect() sobre el pin real y la caja real, así que siguen
// conectando con precisión sin importar el tamaño en pantalla.
type ResaltadoConPos = ResaltadoMapa & { p: { x: number; y: number } };
type Lado = "top" | "bottom" | "left" | "right";
type Callout = ResaltadoConPos & { lado: Lado };
type BoxRefs = MutableRefObject<Record<string, HTMLDivElement | null>>;

// Agrupa cada callout por lado según su zona de origen — norte arriba, sur
// abajo, centro a los costados — para que el conjunto quede repartido en las
// 4 direcciones del mapa en vez de amontonado en 2 costados.
function agruparCallouts(resaltados: ResaltadoMapa[]): Record<Lado, Callout[]> {
  const grupos: Record<Lado, Callout[]> = { top: [], bottom: [], left: [], right: [] };
  let siguienteLadoCentro: "left" | "right" = "left";

  for (const r of resaltados) {
    const p = REGION_POS[r.region];
    if (!p) continue;
    if (r.zona === "norte") grupos.top.push({ ...r, p, lado: "top" });
    else if (r.zona === "sur") grupos.bottom.push({ ...r, p, lado: "bottom" });
    else {
      const lado = siguienteLadoCentro;
      grupos[lado].push({ ...r, p, lado });
      siguienteLadoCentro = lado === "left" ? "right" : "left";
    }
  }
  return grupos;
}

function puntoAncla(lado: Lado, boxRect: DOMRect, origen: DOMRect) {
  const x = boxRect.left - origen.left;
  const y = boxRect.top - origen.top;
  switch (lado) {
    case "top": return { x: x + boxRect.width / 2, y: y + boxRect.height };
    case "bottom": return { x: x + boxRect.width / 2, y };
    case "left": return { x: x + boxRect.width, y: y + boxRect.height / 2 };
    case "right": return { x, y: y + boxRect.height / 2 };
  }
}

function lineaGuia(lado: Lado, pin: { x: number; y: number }, ancla: { x: number; y: number }) {
  if (lado === "top" || lado === "bottom") {
    const trunkY = (pin.y + ancla.y) / 2;
    return `M ${pin.x},${pin.y} L ${pin.x},${trunkY} L ${ancla.x},${trunkY} L ${ancla.x},${ancla.y}`;
  }
  const trunkX = (pin.x + ancla.x) / 2;
  return `M ${pin.x},${pin.y} L ${trunkX},${pin.y} L ${trunkX},${ancla.y} L ${ancla.x},${ancla.y}`;
}

function CalloutBox({ c, boxRefs }: { c: Callout; boxRefs: BoxRefs }) {
  const tone = REPORT_SEVERITY[c.prioridad];
  return (
    <div
      ref={(el) => { boxRefs.current[c.region] = el; }}
      className="w-full max-w-[260px] rounded-lg border-[3px] border-dashed bg-[#0E1516] p-4"
      style={{ borderColor: tone.border }}
    >
      <div className="mb-1.5 text-base font-extrabold leading-tight sm:text-lg" style={{ color: tone.border }}>
        {c.region}
      </div>
      <div className="line-clamp-4 text-sm leading-snug text-[#F4F7F7] sm:text-[15px]">{c.titulo}</div>
    </div>
  );
}

function LeyendaRiesgo() {
  const rows: { color: string; label: string }[] = [
    { color: REPORT_SEVERITY.P4.border, label: "Bajo" },
    { color: REPORT_SEVERITY.P3.border, label: "Medio" },
    { color: REPORT_SEVERITY.P2.border, label: "Alto" },
    { color: REPORT_SEVERITY.P1.border, label: "Crítico" },
  ];
  return (
    <div className="w-full max-w-[260px] rounded-lg border border-border/40 p-4">
      <div className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">Nivel de riesgo</div>
      <div className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-2.5">
            <span className="h-4 w-4 shrink-0 rounded" style={{ background: r.color }} />
            <span className="text-sm font-semibold text-[#C7D0D3]">{r.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MapaInfografia({
  resaltados,
  className,
}: {
  resaltados: ResaltadoMapa[];
  zona?: ZonaMinera;
  className?: string;
}) {
  const grupos = useMemo(() => agruparCallouts(resaltados), [resaltados]);
  const todos = useMemo(() => [...grupos.top, ...grupos.left, ...grupos.right, ...grupos.bottom], [grupos]);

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

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [overlay, setOverlay] = useState({ w: 0, h: 0, lineas: [] as { region: string; d: string }[] });

  useLayoutEffect(() => {
    function medir() {
      const origen = containerRef.current?.getBoundingClientRect();
      const mapa = mapRef.current?.getBoundingClientRect();
      if (!origen || !mapa) return;
      const lineas = todos.flatMap((c) => {
        const boxEl = boxRefs.current[c.region];
        if (!boxEl) return [];
        const pin = {
          x: mapa.left - origen.left + ((c.p.x - MAPA_VB.x) / MAPA_VB.w) * mapa.width,
          y: mapa.top - origen.top + ((c.p.y - MAPA_VB.y) / MAPA_VB.h) * mapa.height,
        };
        const ancla = puntoAncla(c.lado, boxEl.getBoundingClientRect(), origen);
        return [{ region: c.region, d: lineaGuia(c.lado, pin, ancla) }];
      });
      setOverlay({ w: origen.width, h: origen.height, lineas });
    }
    medir();
    const ro = new ResizeObserver(medir);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", medir);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", medir);
    };
  }, [todos]);

  return (
    <div ref={containerRef} className={cn("relative rounded-lg bg-black p-4 md:p-8", className)}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)_minmax(0,240px)] md:grid-rows-[auto_auto_auto]">
        <div className="flex flex-wrap justify-center gap-4 md:col-span-3 md:row-start-1">
          {grupos.top.map((c) => <CalloutBox key={c.region} c={c} boxRefs={boxRefs} />)}
        </div>

        <div className="flex flex-col justify-center gap-4 md:col-start-1 md:row-start-2">
          {grupos.left.map((c) => <CalloutBox key={c.region} c={c} boxRefs={boxRefs} />)}
        </div>

        <div ref={mapRef} className="relative mx-auto w-full max-w-[560px] self-center md:col-start-2 md:row-start-2">
          <svg
            viewBox={`${MAPA_VB.x} ${MAPA_VB.y} ${MAPA_VB.w} ${MAPA_VB.h}`}
            role="img"
            aria-label="Mapa de riesgo nacional del Perú"
            className="w-full"
          >
            <g dangerouslySetInnerHTML={{ __html: mapaConColor }} />
          </svg>
          {todos.map((c) => (
            <span
              key={c.region}
              className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4F7F7]"
              style={{
                left: `${((c.p.x - MAPA_VB.x) / MAPA_VB.w) * 100}%`,
                top: `${((c.p.y - MAPA_VB.y) / MAPA_VB.h) * 100}%`,
                border: `3px solid ${SIN_PARTICIPACION}`,
              }}
              title={c.region}
            />
          ))}
        </div>

        <div className="flex flex-col justify-center gap-4 md:col-start-3 md:row-start-2">
          {grupos.right.map((c) => <CalloutBox key={c.region} c={c} boxRefs={boxRefs} />)}
          <LeyendaRiesgo />
        </div>

        <div className="flex flex-wrap justify-center gap-4 md:col-span-3 md:row-start-3">
          {grupos.bottom.map((c) => <CalloutBox key={c.region} c={c} boxRefs={boxRefs} />)}
        </div>
      </div>

      {/* En mobile todo se apila en una sola columna (mapa, luego cada
          grupo de cajas en orden de lectura) — las líneas guía solo tienen
          sentido cuando las cajas rodean el mapa en el layout de escritorio. */}
      <svg
        className="pointer-events-none absolute inset-0 hidden md:block"
        width={overlay.w}
        height={overlay.h}
        viewBox={`0 0 ${overlay.w} ${overlay.h}`}
      >
        {overlay.lineas.map((l) => (
          <path key={l.region} d={l.d} fill="none" stroke="#E7ECEE" strokeWidth={2} strokeDasharray="6 6" opacity={0.85} />
        ))}
      </svg>
    </div>
  );
}
