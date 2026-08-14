import { ChevronMark } from "@/components/k2/ChevronMark";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

// Portada de "Reporte de Riesgo Sectorial" — réplica exacta de la plantilla
// oficial K2 (título, caja punteada, subtítulo y periodo), con la foto de
// operación real de fondo oscurecida para que el texto siempre resalte.
export function PortadaReporte({ backgroundImage, periodo }: { backgroundImage: string; periodo: string }) {
  return (
    <section className="relative flex min-h-[560px] flex-col justify-end overflow-hidden bg-black px-6 py-12 sm:min-h-[680px] md:min-h-[780px] md:px-10 md:py-16">
      <img src={backgroundImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-75" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/55 to-black" />

      <img src={k2LogoAsset.url} alt="K2" className="absolute left-6 top-6 h-8 w-auto md:left-10 md:top-8 md:h-10" />

      <div className="relative mx-auto w-full max-w-2xl text-center">
        <h1 className="display-condensed text-4xl leading-[0.95] text-white sm:text-5xl md:text-6xl">
          Reporte de riesgo
        </h1>
        <div className="mt-1.5 flex items-center justify-center gap-3 sm:gap-4">
          <ChevronMark className="h-5 w-11 sm:h-6 sm:w-14" />
          <span className="display-condensed text-4xl leading-[0.95] text-white sm:text-5xl md:text-6xl">Sectorial</span>
          <ChevronMark flip className="h-5 w-11 sm:h-6 sm:w-14" />
        </div>

        <div className="mx-auto mt-7 inline-block rounded-md border-2 border-dashed border-accent px-5 py-2.5 sm:mt-8">
          <span className="text-sm font-semibold uppercase tracking-[0.15em] text-accent sm:text-base">
            Sector minero | Perú
          </span>
        </div>

        <div className="mt-8">
          <p className="text-lg font-bold text-accent sm:text-xl">Inteligencia de seguridad</p>
          <p className="text-base text-accent/90 sm:text-lg">para operaciones críticas</p>
        </div>

        <p className="mt-6 text-base font-bold text-accent sm:text-lg">{periodo}</p>
      </div>
    </section>
  );
}
