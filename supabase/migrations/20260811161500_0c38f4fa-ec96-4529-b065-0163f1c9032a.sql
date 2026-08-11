
-- Suscripción al boletín minero por zona: agrega la ubicación de la operación
-- y su clasificación de zona (norte/centro/sur) a los suscriptores existentes.
-- Aditivo y nullable: no afecta las filas ya registradas.
ALTER TABLE public.subscribers
  ADD COLUMN IF NOT EXISTS celular TEXT,
  ADD COLUMN IF NOT EXISTS zona TEXT;
