-- Unified course lessons and student announcements.
-- Existing standalone course resources are promoted into lesson records without deleting
-- their original resource rows or uploaded files.

ALTER TABLE public.lessons
  ALTER COLUMN section_id DROP NOT NULL;

CREATE TEMP TABLE _course_material_lesson_map ON COMMIT DROP AS
SELECT
  cm.id AS material_id,
  gen_random_uuid() AS lesson_id
FROM public.course_materials cm
WHERE cm.lesson_id IS NULL;

INSERT INTO public.lessons (
  id, course_id, section_id, title, description,
  video_provider, video_url, display_order, is_published
)
SELECT
  map.lesson_id,
  cm.course_id,
  NULL,
  cm.title,
  NULL,
  NULL,
  NULL,
  cm.display_order,
  TRUE
FROM _course_material_lesson_map map
JOIN public.course_materials cm ON cm.id = map.material_id;

UPDATE public.course_materials cm
SET lesson_id = map.lesson_id
FROM _course_material_lesson_map map
WHERE cm.id = map.material_id;

CREATE INDEX IF NOT EXISTS lessons_course_display_order_idx
  ON public.lessons (course_id, display_order, created_at);

CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 6000),
  is_published boolean NOT NULL DEFAULT FALSE,
  published_at timestamptz,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX announcements_published_at_idx
  ON public.announcements (is_published, published_at DESC, created_at DESC);

CREATE TABLE public.announcement_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  announcement_id uuid NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (announcement_id, student_id)
);

CREATE INDEX announcement_reads_student_idx
  ON public.announcement_reads (student_id, announcement_id);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_reads ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT SELECT, INSERT ON public.announcement_reads TO authenticated;

CREATE POLICY announcements_select_published_students_or_admin
  ON public.announcements
  FOR SELECT TO authenticated
  USING (
    (SELECT private.is_admin())
    OR (
      is_published = TRUE
      AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = (SELECT auth.uid())
          AND p.role = 'student'
          AND p.account_status = 'approved'
      )
    )
  );

CREATE POLICY announcements_admin_insert
  ON public.announcements
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY announcements_admin_update
  ON public.announcements
  FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY announcements_admin_delete
  ON public.announcements
  FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY announcement_reads_select_own
  ON public.announcement_reads
  FOR SELECT TO authenticated
  USING (student_id = (SELECT auth.uid()));

CREATE POLICY announcement_reads_insert_own_published
  ON public.announcement_reads
  FOR INSERT TO authenticated
  WITH CHECK (
    student_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.announcements a
      WHERE a.id = announcement_id
        AND a.is_published = TRUE
    )
  );

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
