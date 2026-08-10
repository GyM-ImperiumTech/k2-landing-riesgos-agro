
CREATE TABLE public.deliverable_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL UNIQUE CHECK (tipo IN ('alerta','radar','semanal','mensual')),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  bloques JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.deliverable_templates TO authenticated;
GRANT ALL ON public.deliverable_templates TO service_role;

ALTER TABLE public.deliverable_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "templates_select_admin_gerencia" ON public.deliverable_templates
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'gerencia'));

CREATE POLICY "templates_update_admin" ON public.deliverable_templates
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "templates_insert_admin" ON public.deliverable_templates
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_deliverable_templates_updated_at
  BEFORE UPDATE ON public.deliverable_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed inicial de las 4 plantillas por defecto
INSERT INTO public.deliverable_templates (tipo, nombre, descripcion, bloques) VALUES
('alerta', 'Alerta K2', 'Formato para alertas críticas inmediatas.', '[
  {"id":"b1","orden":1,"visible":true,"tipo":"portada","titulo":"Cabecera — Alerta K2","contenido":"ALERTA K2 · Nivel de riesgo CRÍTICO"},
  {"id":"b2","orden":2,"visible":true,"tipo":"evento","titulo":"Evento crítico","contenido":"Detalle factual del evento urgente."},
  {"id":"b3","orden":3,"visible":true,"tipo":"texto","titulo":"Impacto inmediato","contenido":"¿Qué se ve afectado ahora mismo?"},
  {"id":"b4","orden":4,"visible":true,"tipo":"acciones","titulo":"Recomendación K2 — acciones sugeridas","contenido":"1) ...\n2) ...\n3) ..."},
  {"id":"b5","orden":5,"visible":true,"tipo":"fuentes","titulo":"Fuentes","contenido":"Listado con enlace y hora de publicación."}
]'::jsonb),
('radar', 'Diario', 'Recopilado diario con los eventos del día.', '[
  {"id":"b1","orden":1,"visible":true,"tipo":"portada","titulo":"Diario K2","contenido":"Recopilado del día"},
  {"id":"b2","orden":2,"visible":true,"tipo":"mensaje_ejecutivo","titulo":"Mensaje del día","contenido":"Dos o tres líneas con lo más importante."},
  {"id":"b3","orden":3,"visible":true,"tipo":"evento","titulo":"Nivel Alto — noticias del día","contenido":""},
  {"id":"b4","orden":4,"visible":true,"tipo":"evento","titulo":"Nivel Medio — noticias del día","contenido":""},
  {"id":"b5","orden":5,"visible":true,"tipo":"evento","titulo":"Nivel Bajo — contexto y oportunidades","contenido":""},
  {"id":"b6","orden":6,"visible":true,"tipo":"acciones","titulo":"Recomendaciones del día","contenido":""},
  {"id":"b7","orden":7,"visible":true,"tipo":"fuentes","titulo":"Fuentes","contenido":""}
]'::jsonb),
('semanal', 'Semanal', 'Reporte semanal con hallazgos y tendencias.', '[
  {"id":"b1","orden":1,"visible":true,"tipo":"portada","titulo":"Semanal K2","contenido":"Semana XX · rango de fechas"},
  {"id":"b2","orden":2,"visible":true,"tipo":"resumen","titulo":"Resumen ejecutivo de la semana","contenido":""},
  {"id":"b3","orden":3,"visible":true,"tipo":"hallazgos","titulo":"Hallazgos clave","contenido":"Top 5–7 eventos."},
  {"id":"b4","orden":4,"visible":true,"tipo":"tendencias","titulo":"Línea de tiempo de la semana","contenido":""},
  {"id":"b5","orden":5,"visible":true,"tipo":"escenarios","titulo":"Proyección para la próxima semana","contenido":""},
  {"id":"b6","orden":6,"visible":true,"tipo":"acciones","titulo":"Recomendaciones","contenido":""},
  {"id":"b7","orden":7,"visible":true,"tipo":"fuentes","titulo":"Fuentes y metodología","contenido":""}
]'::jsonb),
('mensual', 'Mensual', 'Reporte integral mensual K2.', '[
  {"id":"b1","orden":1,"visible":true,"tipo":"portada","titulo":"Portada — Reporte mensual K2","contenido":"Mes · Sector · Año"},
  {"id":"b2","orden":2,"visible":true,"tipo":"resumen","titulo":"Resumen ejecutivo","contenido":""},
  {"id":"b3","orden":3,"visible":true,"tipo":"hallazgos","titulo":"Alertas estratégicas del entorno","contenido":""},
  {"id":"b4","orden":4,"visible":true,"tipo":"mapa","titulo":"Panorama regional de riesgo","contenido":""},
  {"id":"b5","orden":5,"visible":true,"tipo":"tendencias","titulo":"Línea de tiempo de eventos del mes","contenido":""},
  {"id":"b6","orden":6,"visible":true,"tipo":"escenarios","titulo":"Proyecciones de corto plazo","contenido":""},
  {"id":"b7","orden":7,"visible":true,"tipo":"mensaje_ejecutivo","titulo":"Conclusión","contenido":""},
  {"id":"b8","orden":8,"visible":true,"tipo":"acciones","titulo":"Recomendaciones","contenido":""},
  {"id":"b9","orden":9,"visible":true,"tipo":"cta","titulo":"Contacto K2","contenido":""},
  {"id":"b10","orden":10,"visible":true,"tipo":"fuentes","titulo":"Fuentes y metodología","contenido":""}
]'::jsonb);
