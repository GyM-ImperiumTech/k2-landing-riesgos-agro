import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Menu } from "lucide-react";
import { SidebarNav } from "@/components/k2/SidebarNav";
import { TestModeBanner } from "@/components/k2/TestModeBanner";
import { useK2 } from "@/store/k2Store";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import k2LogoAsset from "@/assets/k2-logo.png.asset.json";

const gerenciaAllowed = ["/inicio", "/aprobaciones", "/distribucion"];

export default function AppLayout() {
  const user = useK2((s) => s.currentUser);
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  if (!user) return <Navigate to="/login" replace />;

  if (user.rol === "gerencia") {
    const ok = gerenciaAllowed.some((p) => pathname === p || pathname.startsWith(p + "/"));
    if (!ok) return <Navigate to="/aprobaciones" replace />;
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex h-screen w-64 shrink-0 sticky top-0 border-r border-sidebar-border">
        <SidebarNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar mobile */}
        <div className="md:hidden flex items-center justify-between gap-2 border-b bg-sidebar text-sidebar-foreground px-3 py-2 sticky top-0 z-30">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 bg-sidebar border-sidebar-border">
              <SidebarNav onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2 min-w-0">
            <img src={k2LogoAsset.url} alt="K2" className="h-10 w-auto" />
          </div>
          <div className="w-9" />
        </div>

        <TestModeBanner />
        <main className="flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
