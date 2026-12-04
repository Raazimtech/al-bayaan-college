DROP POLICY IF EXISTS announcement_reads_select_own ON public.announcement_reads;
CREATE POLICY announcement_reads_select_own_approved_students
  ON public.announcement_reads
  FOR SELECT TO authenticated
  USING (
    student_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role = 'student'
        AND p.account_status = 'approved'
    )
  );

DROP POLICY IF EXISTS announcement_reads_insert_own_published ON public.announcement_reads;
CREATE POLICY announcement_reads_insert_own_published_approved_students
  ON public.announcement_reads
  FOR INSERT TO authenticated
  WITH CHECK (
    student_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role = 'student'
        AND p.account_status = 'approved'
    )
    AND EXISTS (
      SELECT 1 FROM public.announcements a
      WHERE a.id = announcement_id
        AND a.is_published = TRUE
    )
  );
