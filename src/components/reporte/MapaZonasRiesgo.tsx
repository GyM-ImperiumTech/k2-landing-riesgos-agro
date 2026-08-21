import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { EVENTOS, track } from "@/lib/analytics";
import { MAP_FILL, MAP_SIN_PARTICIPACION, REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { Priority, TextoSegmento, ZonaRiesgoActivo } from "@/types/k2";
import peruMapRaw from "@/assets/peru-map.svg?raw";

// id de cada <path> del SVG oficial por nombre de departamento, para poder
// pintar el departamento exacto con su color de criticidad.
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

// Inverso del mapa anterior: del id del <path> del SVG al nombre del
// departamento, para resolver qué región se clicó dentro del mapa.
const NOMBRE_POR_SVG_ID: Record<string, string> = Object.fromEntries(
  Object.entries(SVG_ID_POR_NOMBRE).map(([nombre, id]) => [id, nombre]),
);

// Centro real de cada departamento (getBBox() sobre el SVG oficial, en su
// propio espacio de coordenadas 0–1200).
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

// Contenido interno del SVG oficial (conserva su <style> con el fill
// #A9BBC4), para inyectarlo dentro de nuestro propio <svg>.
const PERU_MAP_INNER = peruMapRaw.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

// Recorte ajustado a la silueta real (el Perú es angosto y alargado): un
// viewBox cuadrado dejaría grandes esquinas vacías.
const MAPA_VB = { x: 150, y: 80, w: 800, h: 1090 };

const NIVELES: { prioridad: Priority | null; label: string }[] = [
  { prioridad: null, label: "Sin participación" },
  { prioridad: "P4", label: "Nivel Bajo" },
  { prioridad: "P3", label: "Nivel medio" },
  { prioridad: "P2", label: "Nivel alto" },
  { prioridad: "P1", label: "Nivel Crítico" },
];

type Lado = ZonaRiesgoActivo["lado"];
type BoxRefs = MutableRefObject<Record<string, HTMLDivElement | null>>;

function Cuerpo({ segmentos }: { segmentos: TextoSegmento[] }) {
  return (
    <>
      {segmentos.map((s, i) =>
        s.destacado ? <strong key={i} className="font-bold">{s.texto}</strong> : <span key={i}>{s.texto}</span>,
      )}
    </>
  );
}

// Callout: píldora de encabezado (relleno oscuro + borde sólido del color de
// criticidad) sobre la caja de detalle (fondo negro + borde punteado).
function Callout({
  zona,
  boxRefs,
  zonaReporte,
}: {
  zona: ZonaRiesgoActivo;
  boxRefs: BoxRefs;
  zonaReporte?: string;
}) {
  const tone = REPORT_SEVERITY[zona.prioridad];
  return (
    <div ref={(el) => { boxRefs.current[zona.region] = el; }} className="w-full">
      <div
        className="rounded-md border-2 px-3 py-2 text-center text-sm font-bold leading-tight text-white sm:text-base"
        style={{ borderColor: tone.border, background: tone.fill }}
      >
        {zona.titulo}
      </div>
      <div
        className="mt-2.5 rounded-md border-2 border-dashed bg-black p-3 text-[13px] leading-snug text-white sm:text-sm"
        style={{ borderColor: tone.border }}
      >
        {/* La amenaza predominante va primero y en versalitas: jerarquía
            visual para reducir la carga de texto sin recortar contenido. */}
        {zona.nivelEtiqueta && (
          <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider" style={{ color: tone.border }}>
            Nivel K2: {zona.nivelEtiqueta}
          </p>
        )}
        {zona.amenaza && <p className="mb-1.5 text-white/75">{zona.amenaza}</p>}
        {zona.cuerpo && <Cuerpo segmentos={zona.cuerpo} />}

        {/* Los focos traen una o dos fuentes de referencia. */}
        {zona.fuentes && zona.fuentes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {zona.fuentes.map((f, i) =>
              f.url ? (
                <a
                  key={f.url}
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-k2-tracked="fuente"
                  onClick={() =>
                    track(EVENTOS.fuenteClic, {
                      radar: "mapa",
                      zona: zonaReporte,
                      foco: zona.titulo,
                      fuente: f.nombre,
                      url: f.url,
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white/80 underline-offset-4 hover:underline focus-visible:underline"
                >
                  Ver fuente{zona.fuentes && zona.fuentes.length > 1 ? ` ${i + 1}` : ""}
                  <ArrowUpRight aria-hidden className="h-3 w-3" />
                </a>
              ) : null,
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Leyenda() {
  return (
    <div className="w-full">
      <div className="mb-2.5 text-base font-bold text-white sm:text-lg">Nivel de Riesgo</div>
      <div className="flex flex-col gap-2">
        {NIVELES.map((n) => {
          const tone = n.prioridad ? REPORT_SEVERITY[n.prioridad] : MAP_SIN_PARTICIPACION;
          return (
            <div
              key={n.label}
              className="rounded-md border-2 px-3 py-1.5 text-center text-sm font-bold sm:text-[15px]"
              style={{
                borderColor: tone.border,
                background: tone.fill,
                color: n.prioridad ? tone.border : "#FFFFFF",
              }}
            >
              {n.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function puntoAncla(lado: Lado, boxRect: DOMRect, origen: DOMRect) {
  const x = boxRect.left - origen.left;
  const y = boxRect.top - origen.top;
  if (lado === "bottom") return { x: x + boxRect.width / 2, y };
  if (lado === "left") return { x: x + boxRect.width, y: y + boxRect.height / 2 };
  return { x, y: y + boxRect.height / 2 };
}

function lineaGuia(lado: Lado, pin: { x: number; y: number }, ancla: { x: number; y: number }) {
  if (lado === "bottom") {
    const trunkY = (pin.y + ancla.y) / 2;
    return `M ${pin.x},${pin.y} L ${pin.x},${trunkY} L ${ancla.x},${trunkY} L ${ancla.x},${ancla.y}`;
  }
  const trunkX = (pin.x + ancla.x) / 2;
  return `M ${pin.x},${pin.y} L ${trunkX},${pin.y} L ${trunkX},${ancla.y} L ${ancla.x},${ancla.y}`;
}

export function MapaZonasRiesgo({ zonas, fuente, zona: zonaReporte, className }: {
  zonas: ZonaRiesgoActivo[];
  fuente?: string;
  /** Zona del reporte que muestra el mapa — solo para analítica. */
  zona?: string;
  className?: string;
}) {
  const grupos = useMemo(() => ({
    left: zonas.filter((z) => z.lado === "left"),
    right: zonas.filter((z) => z.lado === "right"),
    bottom: zonas.filter((z) => z.lado === "bottom"),
  }), [zonas]);

  // Pinta cada departamento destacado con su color de criticidad, inyectando
  // un style inline en su <path> (no se toca la clase compartida del SVG).
  const mapaConColor = useMemo(() => {
    let html = PERU_MAP_INNER;
    for (const z of zonas) {
      // Un foco puede abarcar varios departamentos ("Junín–Pasco"): se pintan
      // todos con el color del foco, no solo el que ancla la caja.
      for (const nombre of z.regiones ?? [z.region]) {
        const svgId = SVG_ID_POR_NOMBRE[nombre];
        if (!svgId) continue;
        html = html.replace(
          new RegExp(`(<path id="${svgId}"[^>]*?)(/>|>)`),
          `$1 style="fill:${MAP_FILL[z.prioridad]};"$2`,
        );
      }
    }
    return html;
  }, [zonas]);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const boxRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [overlay, setOverlay] = useState({ w: 0, h: 0, lineas: [] as { region: string; d: string }[] });

  useLayoutEffect(() => {
    function medir() {
      const origen = containerRef.current?.getBoundingClientRect();
      const mapa = mapRef.current?.getBoundingClientRect();
      if (!origen || !mapa) return;
      const lineas = zonas.flatMap((z) => {
        const boxEl = boxRefs.current[z.region];
        const p = REGION_POS[z.region];
        if (!boxEl || !p) return [];
        const pin = {
          x: mapa.left - origen.left + ((p.x - MAPA_VB.x) / MAPA_VB.w) * mapa.width,
          y: mapa.top - origen.top + ((p.y - MAPA_VB.y) / MAPA_VB.h) * mapa.height,
        };
        const ancla = puntoAncla(z.lado, boxEl.getBoundingClientRect(), origen);
        return [{ region: z.region, d: lineaGuia(z.lado, pin, ancla) }];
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
  }, [zonas]);

  return (
    <div ref={containerRef} className={cn("relative bg-black p-4 md:p-6", className)}>
      {/* El reparto en 3 columnas arranca en `lg`, no en `md`: a 768px las dos
          columnas de callouts se llevan 270px cada una y a la silueta le
          quedaban 132px de ancho (medido) — un sello diminuto entre dos muros
          de texto. En tablet se apila y el mapa se ve completo. */}
      {/* Orden en una columna (mobile/tablet): primero el mapa, después todas
          las tarjetas y al final la leyenda. Sin esto el orden lo dictaba el
          DOM pensado para escritorio y la leyenda aparecía en medio de las
          tarjetas. Se resuelve con `order`, que solo actúa mientras la grilla
          es de una columna; desde `lg` mandan `col-start`/`row-start`. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,270px)_minmax(0,1fr)_minmax(0,270px)]">
        <div className="order-2 flex flex-col justify-center gap-8 lg:col-start-1 lg:row-start-1">
          {grupos.left.map((z) => <Callout key={z.region} zona={z} boxRefs={boxRefs} zonaReporte={zonaReporte} />)}
        </div>

        {/* En mobile el mapa se achica: a ancho completo competía con las
            tarjetas, que son lo que de verdad se lee. */}
        {/* Interacción con el mapa (analítica): un clic delegado resuelve si se
            tocó un marcador (con su región) o un departamento del SVG. */}
        <div
          ref={mapRef}
          onClick={(e) => {
            const t = e.target as HTMLElement;
            const marcador = t.closest<HTMLElement>("[data-region]");
            if (marcador?.dataset.region) {
              track(EVENTOS.mapaInteraccion, { zona: zonaReporte, region: marcador.dataset.region, elemento: "marcador" });
              return;
            }
            const path = t.closest<SVGPathElement>("path[id]");
            const region = path?.id ? NOMBRE_POR_SVG_ID[path.id] : undefined;
            if (region) {
              track(EVENTOS.mapaInteraccion, { zona: zonaReporte, region, elemento: "departamento" });
            }
          }}
          className="order-1 relative mx-auto w-full max-w-[250px] self-center sm:max-w-[340px] lg:order-none lg:col-start-2 lg:row-start-1 lg:max-w-[420px]"
        >
          <svg
            viewBox={`${MAPA_VB.x} ${MAPA_VB.y} ${MAPA_VB.w} ${MAPA_VB.h}`}
            role="img"
            aria-label="Mapa de zonas de riesgo activo en el Perú"
            className="w-full"
          >
            <g dangerouslySetInnerHTML={{ __html: mapaConColor }} />
          </svg>
          {zonas.map((z) => {
            const p = REGION_POS[z.region];
            if (!p) return null;
            return (
              <span
                key={z.region}
                title={z.titulo}
                data-region={z.region}
                className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white"
                style={{
                  left: `${((p.x - MAPA_VB.x) / MAPA_VB.w) * 100}%`,
                  top: `${((p.y - MAPA_VB.y) / MAPA_VB.h) * 100}%`,
                }}
              />
            );
          })}
        </div>

        <div className="order-3 flex flex-col justify-center gap-8 lg:col-start-3 lg:row-start-1">
          {grupos.right.map((z) => <Callout key={z.region} zona={z} boxRefs={boxRefs} zonaReporte={zonaReporte} />)}
          {/* En escritorio la leyenda cierra esta columna, como estaba
              aprobado. En una columna se oculta y se muestra la copia de
              abajo — es la única forma de que quede DESPUÉS de las tarjetas
              inferiores sin mover la composición de escritorio (dos elementos
              no pueden ocupar la misma celda de la grilla). Solo una de las dos
              se renderiza en cada ancho, así que no hay duplicado accesible. */}
          <div className="hidden lg:block">
            <Leyenda />
          </div>
        </div>

        {grupos.bottom.length > 0 && (
          <div className="order-4 grid gap-6 sm:grid-cols-2 lg:col-span-3 lg:row-start-2 lg:mx-auto lg:w-[560px] lg:grid-cols-1">
            {grupos.bottom.map((z) => <Callout key={z.region} zona={z} boxRefs={boxRefs} zonaReporte={zonaReporte} />)}
          </div>
        )}

        <div className="order-5 lg:hidden">
          <Leyenda />
        </div>
      </div>

      {fuente && (
        <p className="relative mt-6 text-xs italic text-muted-foreground">Fuente: {fuente}</p>
      )}

      {/* Líneas guía: solo desde `lg`, el mismo umbral en el que las cajas
          rodean al mapa. En mobile y tablet todo se apila en una columna y
          conectar las cajas al mapa no aportaría nada. */}
      <svg
        className="pointer-events-none absolute inset-0 hidden lg:block"
        width={overlay.w}
        height={overlay.h}
        viewBox={`0 0 ${overlay.w} ${overlay.h}`}
      >
        {overlay.lineas.map((l) => (
          <path key={l.region} d={l.d} fill="none" stroke="#FFFFFF" strokeWidth={2} strokeDasharray="7 6" />
        ))}
      </svg>
    </div>
  );
}
