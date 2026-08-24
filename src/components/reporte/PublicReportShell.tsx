import type { ReactNode } from "react";
import { CornerBrackets } from "@/components/k2/CornerBrackets";
import { useReporteEngagement } from "@/hooks/useReporteEngagement";
import { K2CtaFooter } from "@/components/reporte/K2CtaFooter";
import { ReporteLeadForm } from "@/components/reporte/ReporteLeadForm";
import { ReportEmergencyNumbers } from "@/components/reporte/ReportBrandFooter";
// Lockup oficial para fondo oscuro (k² + "SEGURIDAD Y RESGUARDO"). Reemplaza
// a `k2-logo.png.asset.json`, cuya URL solo resolvía dentro de Lovable.
import k2Logo from "@/assets/k2-logo.png";
import reporteBg from "@/assets/reporte-bg.jpg";

// Armazon compartido por las plantillas publicas de K2: header con logo +
// esquineras decorativas + divisor cian, y cierre (K2CtaFooter, seccion 5:
// quienes somos + Grupo HNG/certificaciones + servicios + CTA + emergencia).
export function PublicReportShell({
  eyebrow,
  titulo,
  subtitulo,
  portada,
  zona,
  cierre,
  children,
}: {
  eyebrow: string;
  titulo: ReactNode;
  subtitulo?: ReactNode;
  /** Portada tipo cover (ver PortadaReporte) — se muestra antes del header compacto. */
  portada?: ReactNode;
  /** Zona del reporte — se propaga al bloque 06 para analítica. */
  zona?: string;
  /** Contenido que va DESPUÉS del bloque 06 (ej. la metodología, bloque 07). */
  cierre?: ReactNode;
  children: ReactNode;
}) {
  // Medición de compromiso a nivel de página (scroll, tiempo activo, salida,
  // enlaces salientes/contacto). Montada una sola vez aquí, en el armazón.
  useReporteEngagement(zona);

  return (
    <div className="k2-landing relative min-h-screen overflow-x-hidden bg-background">
      {/* Fondo con imagen a opacidad mínima + degradado, para dar más
          cuerpo al formato sin competir con el texto. */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <img src={reporteBg} alt="" className="h-full w-full object-cover opacity-[0.07] grayscale" />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/85 to-background" />
      </div>

      <CornerBrackets corner="top-right" />
      <CornerBrackets corner="bottom-left" />

      {portada}

      {/* La franja de header solo aplica a las landings sin portada: cuando hay
          portada, ella ya identifica la pieza y repetirlo abajo era redundante. */}
      {!portada && (
        <header className="relative bg-background-elev text-foreground">
          <div className="max-w-3xl mx-auto flex items-center gap-4 px-6 py-7 k2-fade-up">
            <img src={k2Logo} alt="K2 Seguridad y Resguardo" className="h-11 w-auto md:h-12" />
            <div>
              <span className="eyebrow">{eyebrow}</span>
              <div className="mt-1.5 text-lg font-semibold text-white">{titulo}</div>
              {subtitulo && <div className="text-xs text-foreground/70">{subtitulo}</div>}
            </div>
          </div>
          <div className="cyan-divider" />
        </header>
      )}

      <main className="relative max-w-3xl mx-auto p-6 md:p-10 space-y-8">
        {children}

        <div className="cyan-divider" />

        {/* 06 · EXPERIENCIA K2 — bloque institucional. */}
        <K2CtaFooter zona={zona} />

        {cierre}

        {/* Captura de lead: último bloque de contenido, antes del footer de marca. */}
        <ReporteLeadForm zona={zona} />
      </main>

      {/* Footer: los números de emergencia cierran la página, a todo el ancho. */}
      <footer className="relative mt-10">
        <div className="cyan-divider" />
        <div className="px-4 py-8 md:px-8">
          <ReportEmergencyNumbers />
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Elaborado por el equipo de inteligencia de K2 Seguridad y Resguardo.
          </p>
        </div>
      </footer>
    </div>
  );
}
