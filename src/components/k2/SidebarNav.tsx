import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, FileText, Database, Settings,
  ShieldCheck, LogOut, ClipboardCheck, Building2, Send, LayoutTemplate,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useK2 } from "@/store/k2Store";
import { Button } from "@/components/ui/button";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

const adminPrimary = [
  { to: "/inicio", label: "Inicio", icon: LayoutDashboard },
  { to: "/noticias", label: "Noticias", icon: FileText },
  { to: "/aprobaciones", label: "Aprobaciones", icon: ClipboardCheck },
  { to: "/audiencias", label: "Audiencias", icon: Building2 },
  { to: "/plantillas", label: "Plantillas", icon: LayoutTemplate },
];

const adminSecondary = [
  { to: "/fuentes", label: "Fuentes y monitoreo", icon: Database },
  { to: "/distribucion", label: "Distribución e historial", icon: Send },
  { to: "/configuracion", label: "Configuración", icon: Settings },
];


const gerenciaPrimary = [
  { to: "/inicio", label: "Inicio", icon: LayoutDashboard },
  { to: "/aprobaciones", label: "Aprobaciones", icon: ClipboardCheck },
  { to: "/distribucion", label: "Distribución e historial", icon: Send },
];

const roleLabel: Record<string, string> = {
  admin: "Administrador / Analista",
  gerencia: "Gerencia / Aprobador",
};

export function SidebarNav({ onNavigate, withHeader = true }: { onNavigate?: () => void; withHeader?: boolean }) {
  const user = useK2((s) => s.currentUser);
  const logout = useK2((s) => s.logout);
  const isGerencia = user?.rol === "gerencia";

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
      "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      isActive && "bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-sidebar-primary pl-2",
    );

  const primary = isGerencia ? gerenciaPrimary : adminPrimary;
  const handleClick = () => onNavigate?.();

  return (
    <div className="flex h-full w-full flex-col bg-sidebar text-sidebar-foreground">
      {withHeader && (
        <div className="flex items-center gap-3 px-4 py-6">
          <img src={k2LogoAsset.url} alt="K2" className="h-14 w-auto md:h-16" />
        </div>
      )}

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2">
        {primary.map((it) => (
          <NavLink key={it.to} to={it.to} end={it.to === "/inicio"} className={linkCls} onClick={handleClick}>
            <it.icon className="h-4 w-4" /><span>{it.label}</span>
          </NavLink>
        ))}

        {!isGerencia && (
          <>
            <div className="mt-4 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
              Operación interna
            </div>
            {adminSecondary.map((it) => (
              <NavLink key={it.to} to={it.to} className={linkCls} onClick={handleClick}>
                <it.icon className="h-4 w-4" /><span>{it.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <div className="border-t border-sidebar-border p-3 text-xs">
        <div className="flex items-center gap-2 mb-2">
          <ShieldCheck className="h-4 w-4 text-sidebar-primary" />
          <div className="leading-tight min-w-0">
            <div className="text-white font-medium truncate">{user?.nombre ?? "Invitado"}</div>
            <div className="text-sidebar-foreground/60 truncate">{user ? roleLabel[user.rol] ?? user.rol : "—"}</div>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => { logout(); onNavigate?.(); }}
          className="w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white">
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </Button>
      </div>
    </div>
  );
}
