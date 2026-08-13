import { SimpleMap, type ResaltadoMapa } from "@/components/k2/SimpleMap";
import { NoticiaZonaCard } from "@/components/reporte/NoticiaZonaCard";
import { ReportHeading } from "@/components/k2/ReportHeading";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import { noticiasPorZona, noticiasGlobales, analisisPorZona, recomendacionesSeguridad } from "@/data/contenidoReporteMineria";
import type { NoticiaReporte, Priority, ZonaMinera } from "@/types/k2";

const RANGO_PRIORIDAD: Record<Priority, number> = { P1: 0, P2: 1, P3: 2, P4: 3 };
const ZONAS: ZonaMinera[] = ["norte", "centro", "sur"];

function top2PorZona(z: ZonaMinera): NoticiaReporte[] {
  return [...noticiasPorZona[z]].sort((a, b) => RANGO_PRIORIDAD[a.prioridad] - RANGO_PRIORIDAD[b.prioridad]).slice(0, 2);
}

export function NoticiasZonaList({ zona, subtituloNoticias }: {
  zona: ZonaMinera;
  subtituloNoticias?: string;
}) {
  const noticiasZona = noticiasPorZona[zona];

  const nacional = ZONAS.flatMap((z) => top2PorZona(z).map((n) => ({ ...n, zona: z })));
  const resaltados: ResaltadoMapa[] = nacional
    .filter((n) => n.region)
    .map((n) => ({ region: n.region!, prioridad: n.prioridad, titulo: n.titulo }));

  return (
    <>
      {/* 1 — ¿Qué está pasando a tu alrededor? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a tu alrededor?" />
        <p className="mt-2 text-xs text-muted-foreground">{subtituloNoticias ?? `Lo más relevante para la operación en ${ZONA_LABEL[zona]}`}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {noticiasZona.map((n, i) => <NoticiaZonaCard key={i} noticia={n} />)}
        </div>
      </section>

      <div className="cyan-divider" />

      {/* 2 — ¿Qué está pasando a nivel nacional? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a nivel nacional?" />
        <p className="mt-2 text-xs text-muted-foreground">Las noticias más relevantes de cada zona minera del país, no solo la de su operación.</p>
        <div className="relative left-1/2 right-1/2 -mx-[50vw] mt-4 w-screen max-w-none">
          <SimpleMap resaltados={resaltados} zona={zona} />
        </div>
      </section>

      <div className="cyan-divider" />

      {/* 3 — ¿Qué está pasando a nivel mundial? */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="¿Qué está pasando" lineTwo="a nivel mundial?" />
        <p className="mt-2 text-xs text-muted-foreground">Noticias internacionales con posible impacto en el sector minero.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {noticiasGlobales.map((n, i) => <NoticiaZonaCard key={i} noticia={n} />)}
        </div>
      </section>

      <div className="cyan-divider" />

      {/* 4 — Proyecciones y recomendaciones */}
      <section className="k2-fade-up">
        <ReportHeading lineOne="Proyecciones y" lineTwo="recomendaciones" />
        <p className="mt-3 text-sm leading-relaxed text-white/90">{analisisPorZona[zona]}</p>
        <ul className="mt-4 space-y-1.5 text-sm text-white/90">
          {recomendacionesSeguridad.map((r, i) => (
            <li key={i} className="flex gap-2"><span className="text-accent">·</span><span>{r}</span></li>
          ))}
        </ul>
      </section>
    </>
  );
}
