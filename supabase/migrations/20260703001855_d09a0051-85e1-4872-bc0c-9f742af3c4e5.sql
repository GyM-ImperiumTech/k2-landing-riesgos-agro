-- Restrict ai_prompts SELECT to admins only
DROP POLICY IF EXISTS ai_prompts_select_auth ON public.ai_prompts;
CREATE POLICY ai_prompts_select_admin ON public.ai_prompts FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Restrict deliveries SELECT to admins only (gerencia no longer sees recipient emails)
DROP POLICY IF EXISTS deliveries_select_staff ON public.deliveries;
CREATE POLICY deliveries_select_admin ON public.deliveries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Restrict EXECUTE on SECURITY DEFINER has_role so signed-in users can't call it directly via API
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;