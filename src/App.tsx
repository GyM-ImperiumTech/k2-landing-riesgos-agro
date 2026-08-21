import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, MemoryRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import SuscribirseMineria from "@/pages/SuscribirseMineria";
import NoticiasZona from "@/pages/NoticiasZona";
import NoticiaZonaCorta from "@/pages/NoticiaZonaCorta";
import CasosExitoZona from "@/pages/CasosExitoZona";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Build de previsualización: cuando se compila con `VITE_PREVIEW_RUTA`, el
// router deja de leer la URL del navegador y arranca directo en esa ruta. Hace
// falta para las previsualizaciones autocontenidas que se comparten con el
// cliente: se sirven bajo una ruta ajena (/code/artifact/<id>) y dentro de un
// iframe con sandbox, donde `history.replaceState` lanza SecurityError — así
// que fijar la ruta desde fuera no funciona y BrowserRouter caía en el 404.
// En producción la variable no existe y todo sigue con BrowserRouter.
const RUTA_PREVIEW = import.meta.env.VITE_PREVIEW_RUTA as string | undefined;

// Un solo build sirve las 3 zonas desde subdominios distintos que apuntan a la
// misma EC2 (reporte-norte / reporte-centro / reporte-sur .k2.com.pe). Derivamos
// la zona del hostname para redirigir la raíz `/` a la landing que corresponde.
// Norte es el default: cubre `reporte-norte`, `localhost` y GitHub Pages.
const zonaDesdeHost = (): "norte" | "centro" | "sur" => {
  const host = window.location.hostname;
  if (host.startsWith("reporte-centro")) return "centro";
  if (host.startsWith("reporte-sur")) return "sur";
  return "norte";
};
const Router = ({ children }: { children: ReactNode }) =>
  RUTA_PREVIEW ? (
    <MemoryRouter initialEntries={[RUTA_PREVIEW]}>{children}</MemoryRouter>
  ) : (
    // `basename` = la ruta base del build. En GitHub Pages el sitio cuelga de
    // /<repo>/, así que sin esto ninguna ruta haría match y todo caería en 404.
    // Con base "/" (dev y dominio propio) el basename queda en "/" y no cambia
    // nada.
    <BrowserRouter basename={import.meta.env.BASE_URL}>{children}</BrowserRouter>
  );

// Cada landing es independiente y se llega a ella por un enlace personalizado
// enviado por correo (no hay dashboard ni login) — ver las 4 landings por
// zona minera en CLAUDE.md.
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to={`/reporte/zona/${zonaDesdeHost()}`} replace />} />
          <Route path="/suscribirse-mineria" element={<SuscribirseMineria />} />
          <Route path="/reporte/zona/:zona" element={<NoticiasZona />} />
          <Route path="/reporte/noticia/:zona" element={<NoticiaZonaCorta />} />
          <Route path="/reporte/casos-exito/:zona" element={<CasosExitoZona />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
