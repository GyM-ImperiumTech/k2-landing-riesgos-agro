import { COLUMNA_HERO } from "@/components/reporte/FullBleed";
import { SomosParteGrupoHng } from "@/components/reporte/ReportBrandFooter";
import { cn } from "@/lib/utils";
import somosK2 from "@/assets/somos-k2.jpg";

const PARRAFOS = [
  "K2 es una empresa especializada en soluciones de seguridad personalizadas y diseñadas para mantener la continuidad operativa en sectores y entornos de alta exigencia.",
  "Contamos con un sólido equipo de especialistas técnicos y personal con experiencia militar, lo que garantiza altos estándares operativos y conocimiento especializado.",
  "En K2 priorizamos la tranquilidad y confianza de nuestros clientes, a través de un servicio personalizado integral y de respuesta rápida respaldado por nuestra pentanorma y soporte del Grupo HNG.",
];

// Slide "+10 años resguardando la continuidad operativa": foto a sangre
// completa con la operación real de K2 y el texto sobre el lado oscuro, con el
// degradado reforzando la legibilidad.
export function SomosK2Hero() {
  return (
    <div className="relative overflow-hidden bg-black">
      <img src={somosK2} alt="" className="absolute inset-0 h-full w-full object-cover object-right" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/85 to-black/45 md:bg-gradient-to-r md:from-black md:via-black/85 md:to-transparent" />

      <div className={cn(COLUMNA_HERO, "relative py-10 md:py-14")}>
        {/* Sello del grupo en la esquina superior derecha de la imagen, dentro
            de la columna de contenido para que respete los márgenes laterales. */}
        <div className="flex justify-end">
          <SomosParteGrupoHng className="h-11 w-auto opacity-95 sm:h-12 md:h-14" />
        </div>

        <div className="mt-6 max-w-xl md:mt-4">
          <div className="flex items-end gap-4 sm:gap-5">
            <div className="shrink-0 text-center leading-none">
              <div className="text-5xl font-extrabold text-accent sm:text-6xl md:text-7xl">+10</div>
              <div className="text-2xl font-extrabold text-accent sm:text-3xl">Años</div>
            </div>
            <h3 className="text-2xl font-semibold leading-[1.15] text-white sm:text-3xl md:text-4xl">
              resguardando la <span className="font-extrabold text-accent">continuidad</span>{" "}
              <span className="font-extrabold">operativa</span>
            </h3>
          </div>

          <div className="mt-6 space-y-4">
            {PARRAFOS.map((p) => (
              <p key={p} className="text-justify text-sm leading-relaxed tracking-[-0.01em] text-white/90 sm:text-base">
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
