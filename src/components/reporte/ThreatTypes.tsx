import { Building2, Crosshair, HandCoins, Users, PackageX, UserX, type LucideIcon } from "lucide-react";

// "¿Qué tipo de amenazas enfrenta su operación?" — sección sectorial fija
// (no depende de la zona) tomada de la plantilla oficial de reportes K2.
const AMENAZAS: { icon: LucideIcon; titulo: string; detalle: string }[] = [
  { icon: Building2, titulo: "Invasión de instalaciones", detalle: "Toma de terrenos, bloqueo de accesos, ocupación de campamentos." },
  { icon: Crosshair, titulo: "Ataques armados", detalle: "Explosivos, disparos, emboscadas a personal y vehículos." },
  { icon: HandCoins, titulo: "Extorsión organizada", detalle: "Grupos criminales que exigen \"cupos\" a operaciones formales." },
  { icon: Users, titulo: "Paralización por conflicto social", detalle: "Comunidades que bloquean vías o planta." },
  { icon: PackageX, titulo: "Robo de mineral y equipos", detalle: "Hurto de concentrado, combustible, maquinaria." },
  { icon: UserX, titulo: "Infiltración de personal", detalle: "Trabajadores cooptados por redes de minería ilegal." },
];

export function ThreatTypes() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {AMENAZAS.map(({ icon: Icon, titulo, detalle }) => (
        <li key={titulo} className="flex gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-accent/30 text-accent">
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-semibold text-accent">{titulo}</div>
            <p className="mt-0.5 text-sm text-white/80">{detalle}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
