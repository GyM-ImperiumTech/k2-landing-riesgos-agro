import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { NoticiasZonaList, SeccionMetodologia } from "@/components/reporte/NoticiasZonaList";
import { PublicReportShell } from "@/components/reporte/PublicReportShell";
import { PortadaReporte } from "@/components/reporte/PortadaReporte";
import { ZONA_LABEL } from "@/data/prospectosMineria";
import { trackVistaReporte } from "@/lib/analytics";
import { zonaDesdeHost } from "@/lib/zona";
import type { ZonaMinera } from "@/types/k2";
// Foto oficial de portada (equipo K2 saliendo del socavón), recortada por
// debajo de las máscaras a partir de `AGENTES PORTADA MINA.png`.
import portadaBg from "@/assets/portada-mina.jpg";

const ZONAS_VALIDAS: ZonaMinera[] = ["norte", "centro", "sur"];

/** Periodo del reporte — común a las tres zonas. */
const PERIODO = "Agosto 2026";

function esZonaValida(zona: string | undefined): zona is ZonaMinera {
  return !!zona && (ZONAS_VALIDAS as string[]).includes(zona);
}

export default function NoticiasZona() {
  // Si la ruta trae `:zona` (p. ej. /reporte/zona/centro) se usa ese valor; en
  // la raíz `/` (subdominio pelado) no hay param y la zona se deriva del host.
  const { zona } = useParams();
  const zonaResuelta = zona ?? zonaDesdeHost();
  const zonaValida = esZonaValida(zonaResuelta) ? zonaResuelta : undefined;

  useEffect(() => {
    if (!zonaValida) return;
    trackVistaReporte(zonaValida, `/reporte/zona/${zonaValida}`);
  }, [zonaValida]);

  if (!zonaValida) {
    return (
      <div className="k2-landing min-h-screen flex items-center justify-center p-6 bg-background">
        <Card className="k2-tech-card max-w-md w-full">
          <CardContent className="p-8 text-center space-y-2">
            <h1 className="text-xl font-semibold">Zona no encontrada</h1>
            <p className="text-sm text-muted-foreground">El enlace no corresponde a ninguna zona minera válida (norte, centro o sur).</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <PublicReportShell
      eyebrow="Inteligencia de riesgo · Sector minero"
      titulo={`K2 · Reporte de Riesgo · ${ZONA_LABEL[zonaValida]}`}
      zona={zonaValida}
      portada={
        <PortadaReporte
          backgroundImage={portadaBg}
          periodo={PERIODO}
          // Única diferencia de la portada entre las tres versiones.
          ambito={`Minería · ${ZONA_LABEL[zonaValida]}`}
        />
      }
      // El bloque 07 va después del 06, que lo aporta el armazón.
      cierre={<SeccionMetodologia zona={zonaValida} />}
    >
      <NoticiasZonaList zona={zonaValida} />
    </PublicReportShell>
  );
}
