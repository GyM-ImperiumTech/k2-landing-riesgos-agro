
CREATE TYPE public.app_role AS ENUM ('admin', 'gerencia', 'suscriptor');
CREATE TYPE public.priority_level AS ENUM ('P1', 'P2', 'P3', 'P4');
CREATE TYPE public.deliverable_type AS ENUM ('alerta', 'radar', 'semanal', 'mensual');
CREATE TYPE public.deliverable_status AS ENUM ('en_edicion', 'en_revision', 'cambios_solicitados', 'aprobado', 'enviado', 'archivado');
CREATE TYPE public.raw_news_status AS ENUM ('pendiente_clasificacion', 'clasificado', 'descartado', 'error');
CREATE TYPE public.source_method AS ENUM ('rss', 'scrape', 'manual');

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- USER_ROLES first
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role); $$;

CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "user_roles_admin_manage" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT, empresa TEXT, cargo TEXT, email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nombre)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'nombre', split_part(NEW.email,'@',1)))
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'suscriptor')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SOURCES
CREATE TABLE public.sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL, tipo TEXT NOT NULL, url TEXT NOT NULL,
  metodo public.source_method NOT NULL DEFAULT 'rss',
  frecuencia_min INT NOT NULL DEFAULT 15,
  cobertura TEXT[] NOT NULL DEFAULT '{}',
  regla_activacion public.priority_level[] NOT NULL DEFAULT '{}',
  activa BOOLEAN NOT NULL DEFAULT true,
  ultima_lectura TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sources TO authenticated;
GRANT ALL ON public.sources TO service_role;
ALTER TABLE public.sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sources_select_auth" ON public.sources FOR SELECT TO authenticated USING (true);
CREATE POLICY "sources_admin_manage" ON public.sources FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_sources_updated_at BEFORE UPDATE ON public.sources FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RAW_NEWS
CREATE TABLE public.raw_news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID REFERENCES public.sources(id) ON DELETE SET NULL,
  hash TEXT NOT NULL UNIQUE,
  titulo TEXT NOT NULL, url TEXT, publicado_en TIMESTAMPTZ, raw_content TEXT,
  estado public.raw_news_status NOT NULL DEFAULT 'pendiente_clasificacion',
  motivo_descartado TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX raw_news_estado_idx ON public.raw_news(estado);
CREATE INDEX raw_news_source_id_idx ON public.raw_news(source_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.raw_news TO authenticated;
GRANT ALL ON public.raw_news TO service_role;
ALTER TABLE public.raw_news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "raw_news_admin_all" ON public.raw_news FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_raw_news_updated_at BEFORE UPDATE ON public.raw_news FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- EVENTS
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  raw_news_id UUID REFERENCES public.raw_news(id) ON DELETE SET NULL,
  titulo TEXT NOT NULL, resumen TEXT,
  prioridad public.priority_level NOT NULL,
  tipo_evento TEXT, region TEXT,
  corredores TEXT[] NOT NULL DEFAULT '{}',
  zonas TEXT[] NOT NULL DEFAULT '{}',
  sectores_expuestos TEXT[] NOT NULL DEFAULT '{}',
  impacto_transversal TEXT,
  analisis JSONB NOT NULL DEFAULT '{}'::jsonb,
  fuentes JSONB NOT NULL DEFAULT '[]'::jsonb,
  fecha_evento TIMESTAMPTZ NOT NULL DEFAULT now(),
  fecha_deteccion TIMESTAMPTZ NOT NULL DEFAULT now(),
  estado TEXT NOT NULL DEFAULT 'clasificado',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX events_prioridad_idx ON public.events(prioridad);
CREATE INDEX events_fecha_idx ON public.events(fecha_evento DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "events_select_staff" ON public.events FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'gerencia'));
CREATE POLICY "events_admin_manage" ON public.events FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- DELIVERABLES
CREATE TABLE public.deliverables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo public.deliverable_type NOT NULL,
  nombre TEXT NOT NULL,
  estado public.deliverable_status NOT NULL DEFAULT 'en_edicion',
  bloques JSONB NOT NULL DEFAULT '[]'::jsonb,
  event_ids UUID[] NOT NULL DEFAULT '{}',
  sectores TEXT[] NOT NULL DEFAULT '{}',
  regiones TEXT[] NOT NULL DEFAULT '{}',
  creado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  aprobado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  fecha_evento_inicio TIMESTAMPTZ,
  fecha_evento_fin TIMESTAMPTZ,
  ultima_edicion TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX deliverables_estado_idx ON public.deliverables(estado);
CREATE INDEX deliverables_tipo_idx ON public.deliverables(tipo);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deliverables TO authenticated;
GRANT ALL ON public.deliverables TO service_role;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deliverables_select_staff" ON public.deliverables FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'gerencia'));
CREATE POLICY "deliverables_admin_manage" ON public.deliverables FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "deliverables_gerencia_update" ON public.deliverables FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'gerencia')) WITH CHECK (public.has_role(auth.uid(), 'gerencia'));
CREATE TRIGGER trg_deliverables_updated_at BEFORE UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- APPROVALS
CREATE TABLE public.approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id UUID NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
  autor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  autor_nombre TEXT,
  accion TEXT NOT NULL,
  comentario TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX approvals_deliverable_idx ON public.approvals(deliverable_id);
GRANT SELECT, INSERT ON public.approvals TO authenticated;
GRANT ALL ON public.approvals TO service_role;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "approvals_select_staff" ON public.approvals FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'gerencia'));
CREATE POLICY "approvals_insert_staff" ON public.approvals FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'gerencia'));

-- SUBSCRIBERS
CREATE TABLE public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  empresa TEXT, cargo TEXT,
  sectores TEXT[] NOT NULL DEFAULT '{}',
  regiones TEXT[] NOT NULL DEFAULT '{}',
  activo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscribers TO authenticated;
GRANT ALL ON public.subscribers TO service_role;
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subscribers_admin_manage" ON public.subscribers FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_subscribers_updated_at BEFORE UPDATE ON public.subscribers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- DELIVERIES
CREATE TABLE public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id UUID NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
  subscriber_id UUID REFERENCES public.subscribers(id) ON DELETE SET NULL,
  email TEXT NOT NULL, asunto TEXT,
  estado TEXT NOT NULL DEFAULT 'encolado',
  message_id TEXT, error TEXT,
  fecha TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX deliveries_deliverable_idx ON public.deliveries(deliverable_id);
GRANT SELECT, INSERT, UPDATE ON public.deliveries TO authenticated;
GRANT ALL ON public.deliveries TO service_role;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "deliveries_select_staff" ON public.deliveries FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'gerencia'));
CREATE POLICY "deliveries_admin_manage" ON public.deliveries FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- AI_PROMPTS
CREATE TABLE public.ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  system_prompt TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT 'google/gemini-3-flash-preview',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_prompts TO authenticated;
GRANT ALL ON public.ai_prompts TO service_role;
ALTER TABLE public.ai_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_prompts_select_auth" ON public.ai_prompts FOR SELECT TO authenticated USING (true);
CREATE POLICY "ai_prompts_admin_manage" ON public.ai_prompts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_ai_prompts_updated_at BEFORE UPDATE ON public.ai_prompts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.ai_prompts (key, descripcion, system_prompt, model) VALUES
('classify_news',
 'Prompt de clasificación de noticias en crudo',
 'Eres un analista senior de riesgos para el sector minero peruano. Tu tarea es clasificar noticias en crudo según su relevancia y nivel de riesgo. Debes devolver JSON estructurado con: prioridad (P1=Crítico riesgo inmediato para operaciones/personas/activos; P2=Alto, impacto importante; P3=Medio, impacto parcial; P4=Bajo, contexto general u oportunidad), tipo_evento (breve), region, corredores, zonas, sectores_expuestos (mineria, logistica, energia, agroindustria, etc.), resumen (2-3 líneas), impacto_transversal, analisis (que_ocurrio, acciones_inmediatas, acciones_preventivas, monitorear), descartar (true si es irrelevante o duplicado) y motivo (si se descarta). Sé estricto: si no es relevante para minería/riesgo operacional, descarta.',
 'google/gemini-3-flash-preview'),
('generate_deliverable',
 'Prompt de generación de entregables',
 'Eres el equipo editorial de K2 Risk Intelligence. Recibirás eventos ya clasificados y una plantilla de bloques a llenar. Genera contenido conciso, profesional y accionable para ejecutivos del sector minero. Usa lenguaje directo, evita jerga innecesaria. Cada bloque debe estar orientado a decisión.',
 'google/gemini-3-flash-preview');

-- Seed sample sources (2 pilotos)
INSERT INTO public.sources (nombre, tipo, url, metodo, frecuencia_min, cobertura, regla_activacion, activa) VALUES
('Andina - Minería', 'oficial', 'https://andina.pe/agencia/seccionrss.aspx?sec=1', 'rss', 15, ARRAY['nacional'], ARRAY['P1','P2','P3','P4']::public.priority_level[], true),
('Google News - Conflictos mineros Perú', 'contraste', 'https://news.google.com/rss/search?q=conflicto+minero+Peru&hl=es-419&gl=PE&ceid=PE:es-419', 'rss', 30, ARRAY['nacional'], ARRAY['P1','P2','P3']::public.priority_level[], true);
