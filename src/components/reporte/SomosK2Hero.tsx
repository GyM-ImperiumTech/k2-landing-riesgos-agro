import type { ReactNode } from "react";
import { COLUMNA_HERO } from "@/components/reporte/FullBleed";
import { SomosParteGrupoHng } from "@/components/reporte/ReportBrandFooter";
import { cn } from "@/lib/utils";
import somosK2 from "@/assets/somos-k2.jpg";

// 06 · EXPERIENCIA K2 — foto a sangre completa con la operación real de K2 y el
// texto sobre el lado oscuro, con el degradado reforzando la legibilidad. El
// título y el párrafo llegan del documento editorial (`experienciaK2`), que usa
// el mismo texto en los tres reportes.
export function SomosK2Hero({
  titulo,
  texto,
  cta,
}: {
  titulo: string;
  texto: string;
  /** CTA que va justo debajo del párrafo descriptivo. */
  cta?: ReactNode;
}) {
  // El título viene como "+10 años protegiendo operaciones críticas": se parte
  // para conservar la composición del slide (cifra grande + resto del título).
  const m = titulo.match(/^\+(\d+)\s+(\S+)\s+(.*)$/);
  const cifra = m ? `+${m[1]}` : null;
  const unidad = m ? m[2] : null;
  const resto = m ? m[3] : titulo;

  return (
    // Desde lg el bloque toma la PROPORCIÓN de la foto (1600x575) y el texto se
    // superpone: así la foto nunca se recorta. Antes el alto lo fijaba el texto,
    // y al no coincidir con la proporción de la imagen `object-cover` le comía
    // un 16% de alto — y más aún mientras más ancha la pantalla.
    // Por debajo de lg no hay altura suficiente para superponer el texto, así
    // que la foto va en su proporción natural y el texto debajo, sobre negro.
    <div className="relative overflow-hidden bg-black lg:aspect-[1600/575]">
      <img
        src={somosK2}
        alt=""
        className="block w-full lg:absolute lg:inset-0 lg:h-full lg:object-cover lg:object-right"
      />
      {/* El degradado solo hace falta donde el texto va encima de la foto. */}
      <div className="absolute inset-0 hidden bg-gradient-to-r from-black via-black/85 to-transparent lg:block" />

      <div className={cn(COLUMNA_HERO, "relative py-8 md:py-10 lg:py-10")}>
        {/* Sello del grupo en la esquina superior derecha de la imagen, dentro
            de la columna de contenido para que respete los márgenes laterales. */}
        <div className="flex justify-end">
          <SomosParteGrupoHng className="h-11 w-auto opacity-95 sm:h-12 md:h-14" />
        </div>

        <div className="mt-6 max-w-xl md:mt-4">
          <div className="flex items-end gap-4 sm:gap-5">
            {cifra && (
              <div className="shrink-0 text-center leading-none">
                <div className="text-5xl font-extrabold text-accent sm:text-6xl md:text-7xl">{cifra}</div>
                <div className="text-2xl font-extrabold text-accent sm:text-3xl">{unidad}</div>
              </div>
            )}
            <h3 className="text-2xl font-semibold leading-[1.15] text-white sm:text-3xl md:text-4xl">{resto}</h3>
          </div>

          <p className="mt-6 text-justify text-sm leading-relaxed tracking-[-0.01em] text-white/90 sm:text-base">
            {texto}
          </p>

          {cta && <div className="mt-7">{cta}</div>}
        </div>
      </div>
    </div>
  );
}
