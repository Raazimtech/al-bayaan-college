DROP POLICY IF EXISTS lessons_access_or_admin_select
  ON public.lessons;

CREATE POLICY lessons_access_or_admin_select
  ON public.lessons
  FOR SELECT
  TO authenticated
  USING (
    (
      is_published = TRUE
      AND (SELECT private.has_course_access(course_id))
      AND (
        section_id IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.course_sections s
          WHERE s.id = lessons.section_id
            AND s.course_id = lessons.course_id
            AND s.is_published = TRUE
        )
      )
    )
    OR (SELECT private.is_admin())
  );
