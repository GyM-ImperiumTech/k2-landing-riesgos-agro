import { ChevronMark } from "@/components/k2/ChevronMark";
// Logo oficial para fondos oscuros, derivado de `LOGOTIPO K2 FONDO NEGRO.png`
// (el PNG que dejó el usuario en src/assets). Antes se usaba
// `k2-logo.png.asset.json`, cuya URL (/__l5e/assets-v1/...) solo resuelve
// dentro de Lovable: fuera de ahí el logo salía roto.
import k2Logo from "@/assets/k2-logo.png";

// Portada de "Reporte de Riesgo Sectorial" — réplica exacta de la plantilla
// oficial K2 (título, caja punteada, subtítulo y periodo), con la foto de
// operación real de fondo oscurecida para que el texto siempre resalte.
// Solo cambia el texto de la caja punteada según la zona; la composición
// visual es la misma para norte, centro y sur.
export function PortadaReporte({
  backgroundImage,
  periodo,
  ambito,
}: {
  backgroundImage: string;
  periodo: string;
  /** Ámbito de la caja punteada, ej. "Minería · Zona Norte". */
  ambito: string;
}) {
  return (
    // El bloque se levanta del borde inferior con más padding abajo que arriba,
    // para que el título no quede tan pegado al pie de la portada.
    <section className="relative flex min-h-[560px] flex-col justify-end overflow-hidden bg-black px-6 pb-24 pt-12 sm:min-h-[680px] md:min-h-[780px] md:px-10 md:pb-32 md:pt-16">
      {/* La foto es el original completo (vertical), así que en un hero ancho el
          navegador recorta arriba y abajo, y el encuadre se desplaza según el
          ancho. Los rostros ocupan la banda y≈188–486 del archivo: `15%` es el
          valor más alto que los mantiene completos a 1280, 1600 y 1920 px
          (con 20% y 25% los cascos ya salen cortados). */}
      <img
        src={backgroundImage}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-75"
        style={{ objectPosition: "center 15%" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/55 to-black" />

      <div className="relative mx-auto w-full max-w-2xl text-center">
        <img src={k2Logo} alt="K2 Seguridad y Resguardo" className="mx-auto mb-8 h-16 w-auto sm:h-20 md:h-24" />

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
            {ambito}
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
