DROP POLICY IF EXISTS materials_access_or_admin_select
  ON public.course_materials;

CREATE POLICY materials_access_or_admin_select
  ON public.course_materials
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.is_admin())
    OR (
      (SELECT private.has_course_access(course_id))
      AND (
        lesson_id IS NULL
        OR EXISTS (
          SELECT 1
          FROM public.lessons l
          WHERE l.id = course_materials.lesson_id
            AND l.course_id = course_materials.course_id
            AND l.is_published = TRUE
        )
      )
    )
  );

DROP POLICY IF EXISTS course_materials_admin_or_entitled_select
  ON storage.objects;

CREATE POLICY course_materials_admin_or_entitled_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'course-materials'
    AND (
      (SELECT private.is_admin())
      OR EXISTS (
        SELECT 1
        FROM public.course_materials cm
        WHERE cm.file_path = storage.objects.name
          AND cm.course_id IS NOT NULL
      )
    )
  );
