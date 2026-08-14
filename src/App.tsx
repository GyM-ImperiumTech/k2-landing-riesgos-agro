import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import SuscribirseMineria from "@/pages/SuscribirseMineria";
import NoticiasZona from "@/pages/NoticiasZona";
import NoticiaZonaCorta from "@/pages/NoticiaZonaCorta";
import CasosExitoZona from "@/pages/CasosExitoZona";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

// Cada landing es independiente y se llega a ella por un enlace personalizado
// enviado por correo (no hay dashboard ni login) — ver las 4 landings por
// zona minera en CLAUDE.md.
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/reporte/zona/norte" replace />} />
          <Route path="/suscribirse-mineria" element={<SuscribirseMineria />} />
          <Route path="/reporte/zona/:zona" element={<NoticiasZona />} />
          <Route path="/reporte/noticia/:zona" element={<NoticiaZonaCorta />} />
          <Route path="/reporte/casos-exito/:zona" element={<CasosExitoZona />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
