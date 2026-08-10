
TRUNCATE TABLE public.deliveries, public.approvals, public.deliverables, public.events, public.raw_news, public.subscribers RESTART IDENTITY CASCADE;

GRANT INSERT ON public.subscribers TO anon;

CREATE POLICY "subscribers_public_signup"
  ON public.subscribers
  FOR INSERT
  TO anon
  WITH CHECK (
    email IS NOT NULL
    AND length(email) <= 320
    AND length(nombre) BETWEEN 1 AND 200
  );
