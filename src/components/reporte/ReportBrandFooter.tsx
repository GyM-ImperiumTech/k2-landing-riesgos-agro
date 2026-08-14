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
    // En pantallas anchas la fila se reparte de extremo a extremo; al envolverse
    // en pantallas chicas vuelve a centrarse para no dejar huecos raros.
    <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-5 sm:gap-x-8 lg:justify-between lg:gap-x-4">
      {CERTIFICACIONES.map((c) => (
        <li key={c.alt} className="flex h-14 items-center sm:h-16 lg:h-20">
          {/* Se acota alto Y ancho: normalizar solo por alto hace que los
              logos apaisados (DGAC) se vean enormes al lado de los cuadrados. */}
          <img
            src={c.src}
            alt={c.alt}
            loading="lazy"
            className="max-h-14 w-auto max-w-[110px] object-contain sm:max-h-16 sm:max-w-[140px] lg:max-h-20 lg:max-w-[165px]"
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
    // Es un mapa de bits de 973x154: a ancho completo en un teléfono de 360px
    // queda en 57px de alto y los números no se leen. Como no refluye, en
    // mobile se muestra a un tamaño legible dentro de un contenedor que se
    // desliza en horizontal; desde `md` entra completo y el scroll desaparece.
    <div className="-mx-1 overflow-x-auto px-1 md:mx-0 md:overflow-visible md:px-0">
      <img
        src={numerosEmergencia}
        alt="Números de emergencia: PNP 105, Policía de Carreteras 110, Bomberos 116, SAMU 106, EsSalud 117, Defensa Civil 115, MTC 119"
        className="mx-auto h-auto w-[720px] max-w-none md:w-full md:max-w-[973px]"
      />
    </div>
  );
}

export function SomosParteGrupoHng({ className }: { className?: string }) {
  // El PNG viene con el fondo negro quemado dentro (0 píxeles transparentes),
  // así que sobre una foto se veía como un rectángulo negro flotando.
  // `mix-blend-screen` hace que el negro no aporte nada y solo se vea el sello.
  return (
    <img
      src={somosParteGrupoHng}
      alt="Somos parte del Grupo HNG"
      className={`mix-blend-screen ${className ?? "h-9 w-auto"}`}
    />
  );
}
