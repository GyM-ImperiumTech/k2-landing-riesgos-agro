import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { COLUMNA_HERO } from "@/components/reporte/FullBleed";
import { EVENTOS, track } from "@/lib/analytics";
import { priorityLabel } from "@/lib/labels";
import { REPORT_SEVERITY } from "@/lib/reportSeverity";
import type { NoticiaReporte } from "@/types/k2";

// Las fechas llegan ya redactadas desde el documento editorial ("2 de julio de
// 2026"), así que se muestran literales: no se reformatean.

// Destaca la palabra/frase clave del titular. Va en blanco (no en cian) porque
// el titular ya esta pintado con el color de su nivel de riesgo y un tercer
// color competiria con esa lectura. Sin coincidencia, devuelve el texto igual.
function tituloConResaltado(titulo: string, palabraClave?: string) {
  if (!palabraClave) return titulo;
  const i = titulo.toLowerCase().indexOf(palabraClave.toLowerCase());
  if (i === -1) return titulo;
  return (
    <>
      {titulo.slice(0, i)}
      <span className="text-white">{titulo.slice(i, i + palabraClave.length)}</span>
      {titulo.slice(i + palabraClave.length)}
    </>
  );
}

function usaMenosMovimiento() {
  const [menos, setMenos] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMenos(mq.matches);
    const on = (e: MediaQueryListEvent) => setMenos(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return menos;
}

/**
 * Hero rotativo de noticias: la foto de la noticia activa ocupa todo el
 * cuadro y hace crossfade al cambiar, con el detalle completo visible en el
 * propio slide — ya no hace falta abrir un popup para leerlo. La tira de
 * miniaturas permite saltar a cualquier noticia y marca cuál está activa.
 */
export function NoticiaHeroCarousel({
  noticias,
  intervaloMs = 9000,
  resaltarPalabraClave = false,
  etiqueta,
  radar,
  zona,
}: {
  noticias: NoticiaReporte[];
  intervaloMs?: number;
  resaltarPalabraClave?: boolean;
  /** Nombre accesible del carrusel, ej. "Radar regional". */
  etiqueta: string;
  /** Identifica el carrusel en analítica: "regional" | "internacional". */
  radar?: string;
  zona?: string;
}) {
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);
  const menosMovimiento = usaMenosMovimiento();
  const total = noticias.length;

  // `origen` distingue el avance automático del deslizamiento del visitante:
  // solo lo segundo es una interacción real que interesa medir.
  const ir = useCallback(
    (i: number, origen: "manual" | "auto" = "manual") => {
      const idx = ((i % total) + total) % total;
      setActivo(idx);
      if (origen === "manual") {
        track(EVENTOS.noticiaCambio, {
          radar,
          zona,
          posicion: idx + 1,
          total,
          titular: noticias[idx]?.titulo,
        });
      }
    },
    [total, radar, zona, noticias],
  );

  // Deslizamiento: funciona igual con el dedo y con el ratón porque los
  // eventos de puntero unifican ambos. No se llama a preventDefault, así que
  // el scroll vertical de la página sigue siendo el del navegador.
  const gesto = useRef<{ x: number; y: number } | null>(null);

  const alSoltar = (e: React.PointerEvent) => {
    const ini = gesto.current;
    gesto.current = null;
    if (!ini) return;
    const dx = e.clientX - ini.x;
    const dy = e.clientY - ini.y;
    // Umbral de 45px y gesto claramente horizontal: por debajo de eso es un
    // clic suelto, y si domina el eje vertical el visitante está haciendo
    // scroll, no cambiando de noticia.
    if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
    ir(dx < 0 ? activo + 1 : activo - 1);
  };

  // Auto-avance: el timeout se recrea con cada slide, así el tiempo de
  // lectura arranca de cero en cada cambio (incluso si fue manual).
  useEffect(() => {
    if (pausado || menosMovimiento || total < 2) return;
    const id = window.setTimeout(() => setActivo((i) => (i + 1) % total), intervaloMs);
    return () => window.clearTimeout(id);
  }, [activo, pausado, menosMovimiento, total, intervaloMs]);

  if (total === 0) return null;

  const n = noticias[activo];
  const tone = REPORT_SEVERITY[n.prioridad];

  return (
    <div
      role="group"
      aria-roledescription="carrusel"
      aria-label={etiqueta}
      className="relative touch-pan-y overflow-hidden bg-black"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocusCapture={() => setPausado(true)}
      onBlurCapture={() => setPausado(false)}
      onPointerDown={(e) => {
        // Los controles propios (miniaturas, flechas, enlace a la fuente) ya
        // resuelven su clic; y la tira de miniaturas necesita su desplazamiento
        // horizontal nativo, así que no se le roba el gesto.
        if ((e.target as HTMLElement).closest("button, a, [data-tira-miniaturas]")) return;
        gesto.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={alSoltar}
      onPointerCancel={() => { gesto.current = null; }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); ir(activo + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); ir(activo - 1); }
      }}
    >
      {/* En mobile la foto NO va detrás del texto: ocupa una banda propia
          arriba y el texto queda debajo sobre negro. Superponerlos en 360px
          obliga a oscurecer tanto la imagen que ni se ve la foto ni se lee
          cómodo el texto — con 4 párrafos encima era el problema real de
          legibilidad. Desde `md` hay ancho de sobra y vuelve la composición
          aprobada: la foto a sangre completa con el texto encima. */}
      <div className="relative aspect-[16/10] sm:aspect-[2/1] md:absolute md:inset-0 md:aspect-auto">
        {/* Capas de fondo: una por noticia, sólo la activa a opacidad 1 — el
            navegador interpola la opacidad y produce el crossfade. */}
        {noticias.map((it, i) => (
          it.imagen ? (
            <img
              key={i}
              src={it.imagen}
              alt=""
              aria-hidden={i !== activo}
              loading={i === 0 ? "eager" : "lazy"}
              className={cn(
                // Los collages oficiales son 3 fotos claras en horizontal: a
                // opacidad plena el texto blanco encima perdía contraste. Se
                // bajan a 72% sobre el fondo negro, que oscurece parejo sin
                // apagar la foto.
                "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 motion-reduce:transition-none",
                i === activo ? "opacity-[0.72]" : "opacity-0",
              )}
            />
          ) : null
        ))}

        {/* Tinte del color de criticidad + degradado oscuro para legibilidad. */}
        <div
          className="absolute inset-0 transition-colors duration-700 motion-reduce:transition-none"
          style={{ background: `linear-gradient(120deg, ${tone.border}33, transparent 65%)` }}
        />
        {/* En mobile el degradado funde el pie de la banda con el negro sobre
            el que va el texto. Desde md el texto se superpone a la foto, así
            que el velo negro tiene que ser bastante opaco del lado del texto y
            desvanecerse hacia la derecha para que la foto siga viéndose. */}
        {/* El texto llega hasta un ~58% del ancho, así que la parte opaca del
            degradado tiene que cubrir esa franja entera: el corte anterior
            aclaraba justo donde terminan los renglones más largos. */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent md:bg-gradient-to-r md:from-black md:via-black/92 md:to-black/40" />
        {/* Velo parejo: los collages tienen zonas muy claras (cielo, sacos
            blancos) donde el degradado direccional no alcanza. */}
        <div className="absolute inset-0 bg-black/15 md:bg-black/20" />
      </div>

      {/* La foto llega de borde a borde, pero el contenido se mantiene dentro
          de COLUMNA_HERO — la misma que usa el encabezado de la sección, para
          que los títulos queden alineados con este texto.
          El reparto en 2 columnas arranca en lg: a 768px las miniaturas se
          llevaban tanto ancho que el texto quedaba en una columna de ~164px,
          así que en tablet el contenido se apila. */}
      <div
        className={cn(
          COLUMNA_HERO,
          // Sin `items-end` global: el texto se ancla arriba (pegado al título
          // de la sección, con respiro hacia abajo) y solo las miniaturas
          // bajan a la esquina inferior derecha.
          // `grid-cols-1` (= minmax(0,1fr)) no es decorativo: sin él la columna
          // implícita se dimensiona por el min-content de la tira de miniaturas
          // (414px con 4 fotos) y en mobile desborda el área de 335px. Al estar
          // el hero en overflow-hidden eso no genera scroll: RECORTA el borde
          // derecho (la última miniatura y el filo del texto).
          "relative grid grid-cols-1 gap-6 py-7 md:min-h-[520px] md:pb-8 md:pt-8 lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10",
        )}
      >
        {/* Panel de texto: el detalle completo va aquí, no en un popup. */}
        <div key={activo} className="max-w-xl animate-in fade-in duration-500 motion-reduce:animate-none lg:self-start">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
              style={{ border: `1px solid ${tone.border}`, color: tone.border }}
            >
              {/* Nivel LITERAL del documento (incluye variantes como
                  "MEDIO-ALTO" que no existen en priorityLabel). */}
              {n.nivelEtiqueta ?? priorityLabel[n.prioridad]}
            </span>
            {/* Región para el radar regional, país para el internacional. */}
            <span className="text-xs text-white/70">
              {[n.region ?? n.pais, n.lugar, n.fecha].filter(Boolean).join(" · ")}
            </span>
          </div>

          {/* Un escalon por debajo del titulo de seccion (2xl/3xl) y en
              semibold: el titular no debe competir con el encabezado. El color
              lo da el nivel de riesgo (rojo critico / naranja alto / amarillo
              medio / verde bajo), igual que la leyenda del mapa. */}
          <h3
            className="mt-3 text-lg font-semibold leading-snug [text-shadow:0_2px_16px_rgba(0,0,0,0.7)] sm:text-xl md:text-2xl"
            style={{ color: tone.border }}
          >
            {resaltarPalabraClave ? tituloConResaltado(n.titulo, n.palabraClave) : n.titulo}
          </h3>

          {/* Justificado SIN partir palabras (nada de hyphens: el usuario no
              quiere guiones de corte). Para que el justificado no abra huecos
              entre palabras se compacta el entreletrado un -0.01em, que entran
              mas caracteres por linea y el reparto de espacio es menor. */}
          {/* Justificado SOLO desde sm. En una columna de 360px el justificado
              abre huecos enormes entre palabras (se ve en el reporte publicado),
              y el entreletrado negativo que lo compensaba aprieta demasiado la
              lectura en pantalla chica. */}
          <p className="mt-3.5 text-left text-sm leading-[1.7] text-white/95 sm:text-base sm:leading-relaxed">{n.resumen}</p>
          {n.detalle && (
            <p className="mt-3 text-left text-sm leading-[1.7] text-white/75 sm:mt-2.5 sm:leading-relaxed">{n.detalle}</p>
          )}

          {/* Lectura K2: interpretación propia, marcada con una barra del color
              de criticidad para separarla del relato de la noticia. */}
          {n.lecturaK2 && (
            <div className="mt-4 border-l-2 pl-3.5" style={{ borderColor: tone.border }}>
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: tone.border }}>
                Lectura K2
              </p>
              <p className="mt-1 text-left text-sm leading-[1.7] text-white/85 sm:leading-relaxed">
                {n.lecturaK2}
              </p>
            </div>
          )}

          {n.amenazas && n.amenazas.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/50">
                Amenazas predominantes
              </p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {n.amenazas.map((a) => (
                  <li
                    key={a}
                    className="rounded-full border border-white/25 px-2.5 py-0.5 text-[11px] font-medium text-white/80"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Radar internacional: "Qué puede enseñarnos" + patrón. */}
          {n.queEnsena && (
            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-accent/85">Qué puede enseñarnos</p>
              <p className="mt-1 text-left text-sm leading-[1.7] text-white/85 sm:leading-relaxed">
                {n.queEnsena}
              </p>
            </div>
          )}
          {n.patron && (
            <p className="mt-3 text-sm text-white/75">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/50">Patrón: </span>
              {n.patron}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="text-xs text-white/55">Fuente: {n.fuente}</p>
            {n.url && (
              <a
                href={n.url}
                target="_blank"
                rel="noopener noreferrer"
                data-k2-tracked="fuente"
                onClick={() =>
                  track(EVENTOS.fuenteClic, {
                    radar,
                    zona,
                    titular: n.titulo,
                    fuente: n.fuente,
                    url: n.url,
                  })
                }
                className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-accent underline-offset-4 hover:underline focus-visible:underline"
              >
                Ver fuente oficial
                <ArrowUpRight aria-hidden className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
          </div>
        </div>

        {/* Tira de miniaturas — hace de selector y de indicador de posición. */}
        <div className="flex min-w-0 flex-col gap-3 lg:items-end lg:gap-4 lg:self-end">
          {/* En lg la tira baja al final para quedar pegada a la esquina
              inferior derecha, con las flechas encima. */}
          <div
            data-tira-miniaturas
            className="-mx-1 flex touch-pan-x gap-2.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0 lg:order-2 lg:gap-3"
          >
            {noticias.map((it, i) => {
              const t = REPORT_SEVERITY[it.prioridad];
              const esActivo = i === activo;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => ir(i)}
                  aria-current={esActivo}
                  aria-label={`Ver: ${it.titulo}`}
                  className={cn(
                    "group relative aspect-[3/4] w-[96px] shrink-0 overflow-hidden rounded-lg transition-all duration-300 sm:w-[112px] lg:w-[146px]",
                    esActivo
                      ? "ring-2 ring-white lg:scale-105"
                      : "opacity-70 hover:opacity-100 focus-visible:opacity-100",
                  )}
                  style={esActivo ? { boxShadow: `0 0 0 4px ${t.border}55` } : undefined}
                >
                  {/* `thumbnail` si el documento entrega una aparte; si no, la
                      misma imagen principal de la noticia. */}
                  {(it.thumbnail ?? it.imagen) && (
                    // La miniatura es vertical (3/4) y el collage horizontal
                    // (16/9): al recortar se conserva la franja CENTRAL, que es
                    // la foto del medio del collage. Se pierden los laterales a
                    // propósito — lo importante es que la miniatura se lea
                    // como una imagen centrada y no como un borde cortado.
                    <img
                      src={it.thumbnail ?? it.imagen}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
                  {/* Solo el titular: el detalle completo se lee cuando la
                      noticia pasa a ser el slide principal. */}
                  <span className="absolute inset-x-2 bottom-2 line-clamp-4 text-left text-[10px] font-semibold leading-tight text-white sm:text-[11px] lg:text-xs">
                    {it.titulo}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Flechas juntas bajo la tira: en mobile basta con tocar las
              miniaturas, así que se ocultan. */}
          <div className="hidden gap-2 md:flex lg:order-1">
            <button
              type="button"
              aria-label="Noticia anterior"
              onClick={() => ir(activo - 1)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Noticia siguiente"
              onClick={() => ir(activo + 1)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Progreso del auto-avance: se reinicia en cada slide vía `key`. */}
      {total > 1 && (
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
          <div
            key={`${activo}-${pausado}`}
            className={cn("h-full", !pausado && !menosMovimiento && "k2-progress")}
            style={{
              background: tone.border,
              animationDuration: `${intervaloMs}ms`,
              transform: pausado || menosMovimiento ? undefined : "scaleX(0)",
            }}
          />
        </div>
      )}
    </div>
  );
}
