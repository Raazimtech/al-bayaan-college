-- Keep anonymous public reads separate from authenticated administrator reads.
-- The private.is_admin() helper is intentionally not executable by anon.

DROP POLICY IF EXISTS packages_public_or_admin_select ON public.packages;
CREATE POLICY packages_public_select
  ON public.packages
  FOR SELECT
  TO anon
  USING (is_active = true);
CREATE POLICY packages_authenticated_select
  ON public.packages
  FOR SELECT
  TO authenticated
  USING (is_active = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS package_courses_public_or_admin_select ON public.package_courses;
CREATE POLICY package_courses_public_select
  ON public.package_courses
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1
      FROM public.packages p
      WHERE p.id = package_courses.package_id
        AND p.is_active = true
    )
  );
CREATE POLICY package_courses_authenticated_select
  ON public.package_courses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.packages p
      WHERE p.id = package_courses.package_id
        AND (p.is_active = true OR (SELECT private.is_admin()))
    )
  );

DROP POLICY IF EXISTS payment_methods_public_or_admin_select ON public.payment_methods;
CREATE POLICY payment_methods_public_select
  ON public.payment_methods
  FOR SELECT
  TO anon
  USING (is_enabled = true);
CREATE POLICY payment_methods_authenticated_select
  ON public.payment_methods
  FOR SELECT
  TO authenticated
  USING (is_enabled = true OR (SELECT private.is_admin()));
