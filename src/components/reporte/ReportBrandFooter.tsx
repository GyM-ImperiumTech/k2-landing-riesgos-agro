import somosParteGrupoHng from "@/assets/reporte-pdf/somos-parte-grupo-hng.png";
import numerosEmergencia from "@/assets/reporte-pdf/numeros-emergencia.png";
import iso9001 from "@/assets/certificaciones/cert-iso-9001.png";
import iso45001 from "@/assets/certificaciones/cert-iso-45001.png";
import iso14001 from "@/assets/certificaciones/cert-iso-14001.png";
import iqnet from "@/assets/certificaciones/cert-iqnet.png";
import basc from "@/assets/certificaciones/cert-basc.png";
import peruCertification from "@/assets/certificaciones/cert-iso-37001.png";
import dgac from "@/assets/certificaciones/dgac.png";
import sucamec from "@/assets/certificaciones/cert-sucamec.png";

// Se arma con los logos individuales (PNG con fondo transparente) en vez de la
// tira compuesta del PDF: esa imagen traía el fondo gris #293D4A quemado
// dentro, así que no había forma de quitarlo por CSS.
const CERTIFICACIONES: { src: string; alt: string }[] = [
  { src: iso9001, alt: "ISO 9001" },
  { src: iso45001, alt: "ISO 45001" },
  { src: iso14001, alt: "ISO 14001" },
  { src: iqnet, alt: "IQNET" },
  { src: basc, alt: "BASC" },
  { src: peruCertification, alt: "Perú Certification — ISO 37001" },
  { src: dgac, alt: "DGAC Perú" },
  { src: sucamec, alt: "SUCAMEC" },
];

export function ReportCertifications() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-4 sm:gap-x-7">
      {CERTIFICACIONES.map((c) => (
        <li key={c.alt} className="flex h-11 items-center sm:h-12">
          {/* Se acota alto Y ancho: normalizar solo por alto hace que los
              logos apaisados (DGAC) se vean enormes al lado de los cuadrados. */}
          <img
            src={c.src}
            alt={c.alt}
            loading="lazy"
            className="max-h-11 w-auto max-w-[92px] object-contain sm:max-h-12 sm:max-w-[104px]"
          />
        </li>
      ))}
    </ul>
  );
}

// Números de emergencia: se mantiene el gráfico oficial porque incluye los
// escudos institucionales (PNP, Bomberos, SAMU, EsSalud, Defensa Civil, MTC),
// que no se pueden recrear con texto.
export function ReportEmergencyNumbers() {
  return (
    <img
      src={numerosEmergencia}
      alt="Números de emergencia: PNP 105, Policía de Carreteras 110, Bomberos 116, SAMU 106, EsSalud 117, Defensa Civil 115, MTC 119"
      className="mx-auto h-auto w-full max-w-[973px]"
    />
  );
}

export function SomosParteGrupoHng({ className }: { className?: string }) {
  return <img src={somosParteGrupoHng} alt="Somos parte del Grupo HNG" className={className ?? "h-9 w-auto opacity-90"} />;
}
