import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import AppLayout from "@/layouts/AppLayout";
import Login from "@/pages/Login";
import RestablecerPassword from "@/pages/RestablecerPassword";
import Suscribirse from "@/pages/Suscribirse";
import SuscribirseMineria from "@/pages/SuscribirseMineria";
import ReporteProspecto from "@/pages/ReporteProspecto";
import NoticiasZona from "@/pages/NoticiasZona";
import Inicio from "@/pages/Inicio";
import Noticias from "@/pages/Noticias";
import ReporteEditor from "@/pages/ReporteEditor";
import ReporteDetalle from "@/pages/ReporteDetalle";
import Fuentes from "@/pages/Fuentes";
import Distribucion from "@/pages/Distribucion";
import Plantillas from "@/pages/Plantillas";


import Configuracion from "@/pages/Configuracion";
import Audiencias from "@/pages/Audiencias";
import Aprobaciones from "@/pages/Aprobaciones";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/restablecer-password" element={<RestablecerPassword />} />
          <Route path="/suscribirse" element={<Suscribirse />} />
          <Route path="/suscribirse-mineria" element={<SuscribirseMineria />} />
          <Route path="/reporte/:prospectoId" element={<ReporteProspecto />} />
          <Route path="/reporte/zona/:zona" element={<NoticiasZona />} />
          <Route element={<AppLayout />}>
            <Route path="/inicio" element={<Inicio />} />
            <Route path="/noticias" element={<Noticias />} />
            <Route path="/eventos" element={<Navigate to="/noticias" replace />} />
            <Route path="/actividad" element={<Navigate to="/noticias" replace />} />
            <Route path="/aprobaciones" element={<Aprobaciones />} />
            <Route path="/aprobaciones/:id" element={<Aprobaciones />} />
            <Route path="/audiencias" element={<Audiencias />} />
            <Route path="/destinatarios" element={<Navigate to="/audiencias" replace />} />
            <Route path="/reportes" element={<Navigate to="/noticias?tab=entregables" replace />} />
            <Route path="/reportes/:id" element={<ReporteEditor />} />
            <Route path="/reportes/:id/analisis" element={<ReporteDetalle />} />
            <Route path="/reportes/:id/analisis/:eventoId" element={<ReporteDetalle />} />
            <Route path="/fuentes" element={<Fuentes />} />
            <Route path="/plantillas" element={<Plantillas />} />
            <Route path="/distribucion" element={<Distribucion />} />

            <Route path="/envios" element={<Navigate to="/distribucion" replace />} />
            <Route path="/rendimiento" element={<Navigate to="/inicio" replace />} />
            <Route path="/feedback" element={<Navigate to="/inicio" replace />} />
            <Route path="/configuracion" element={<Configuracion />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
