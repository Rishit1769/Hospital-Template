DROP POLICY IF EXISTS "Public reads settings" ON public.site_settings;
DROP POLICY IF EXISTS "Signed-in reads settings" ON public.site_settings;

CREATE POLICY "Public reads live settings" ON public.site_settings
  FOR SELECT TO anon
  USING (id = 1);

CREATE POLICY "Editors read settings" ON public.site_settings
  FOR SELECT TO authenticated
  USING ((SELECT public.is_content_editor()));