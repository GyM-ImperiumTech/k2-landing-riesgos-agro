import { ArrowUpRight, FileWarning, Newspaper, ClipboardList, Trophy, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import type { ZonaMinera } from "@/types/k2";

const ZONAS: ZonaMinera[] = ["norte", "centro", "sur"];

// Mismos colores estables por zona que usa el mapa de riesgo (SimpleMap),
// para que la galeria de plantillas se lea coherente con el resto del producto.
const ZONA_ACCENT: Record<ZonaMinera, string> = {
  norte: "#00A7A8",
  centro: "hsl(var(--gold))",
  sur: "#8B6BD8",
};

type Plantilla = {
  zona?: ZonaMinera;
  titulo: string;
  descripcion: string;
  href: string;
};

type Categoria = {
  id: string;
  titulo: string;
  descripcion: string;
  icon: LucideIcon;
  plantillas: Plantilla[];
};

const CATEGORIAS: Categoria[] = [
  {
    id: "reportes",
    titulo: "Reportes de riesgo",
    descripcion: "Reporte completo por zona: panorama, mapa, amenazas e incidentes registrados.",
    icon: FileWarning,
    plantillas: ZONAS.map((zona) => ({
      zona,
      titulo: `Reporte de riesgo — ${ZONA_LABEL[zona]}`,
      descripcion: "Panorama de riesgo, mapa nacional, tipos de amenaza e incidentes registrados de la zona.",
      href: `/reporte/zona/${zona}`,
    })),
  },
  {
    id: "noticias",
    titulo: "Noticias cortas",
    descripcion: "Una alerta puntual, lista para compartir sin el reporte completo.",
    icon: Newspaper,
    plantillas: ZONAS.map((zona) => ({
      zona,
      titulo: `Noticia corta — ${ZONA_LABEL[zona]}`,
      descripcion: "Una sola alerta destacada de la zona, con severidad, fecha y fuente.",
      href: `/reporte/noticia/${zona}`,
    })),
  },
  {
    id: "formulario",
    titulo: "Formulario",
    descripcion: "Suscripción pública que clasifica al prospecto por zona minera.",
    icon: ClipboardList,
    plantillas: [
      {
        titulo: "Boletín de riesgo minero por zona",
        descripcion: "Formulario público de suscripción — clasifica automáticamente por zona (norte/centro/sur).",
        href: "/suscribirse-mineria",
      },
    ],
  },
  {
    id: "casos-exito",
    titulo: "Casos de éxito",
    descripcion: "Cómo K2 anticipó o resolvió un riesgo real, con resultados concretos.",
    icon: Trophy,
    plantillas: ZONAS.map((zona) => ({
      zona,
      titulo: `Caso de éxito — ${ZONA_LABEL[zona]}`,
      descripcion: "Historia de referencia de la zona, con resultados medibles para el cliente.",
      href: `/reporte/casos-exito/${zona}`,
    })),
  },
];

export default function Plantillas() {
  return (
    <div className="space-y-8 p-3 sm:p-6">
      <header className="animate-in fade-in slide-in-from-bottom-1 duration-500">
        <h1 className="text-2xl font-semibold">Plantillas</h1>
        <p className="text-sm text-muted-foreground">
          Piezas públicas listas para compartir, con la línea gráfica de K2. Cada una abre en una pestaña nueva tal como la ve el destinatario.
        </p>
      </header>

      {CATEGORIAS.map((cat, catIdx) => (
        <section
          key={cat.id}
          className="animate-in fade-in slide-in-from-bottom-2"
          style={{ animationDelay: `${catIdx * 80}ms`, animationDuration: "500ms", animationFillMode: "both" }}
        >
          <div className="mb-3 flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-primary/20">
              <cat.icon className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">{cat.titulo}</h2>
              <p className="text-xs text-muted-foreground">{cat.descripcion}</p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cat.plantillas.map((p, i) => (
              <a
                key={p.href}
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group animate-in fade-in"
                style={{ animationDelay: `${catIdx * 80 + i * 60}ms`, animationDuration: "450ms", animationFillMode: "both" }}
              >
                <Card className="h-full k2-tech-card transition-transform duration-200 group-hover:-translate-y-0.5">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      {p.zona ? (
                        <span
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide"
                          style={{ color: ZONA_ACCENT[p.zona] }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: ZONA_ACCENT[p.zona] }} />
                          {ZONA_LABEL[p.zona]}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">General</span>
                      )}
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                    </div>
                    <div className="text-sm font-medium leading-snug">{p.titulo}</div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{p.descripcion}</p>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
