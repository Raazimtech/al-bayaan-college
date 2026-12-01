-- Individual courses and packages are one-time purchases.
UPDATE public.courses SET billing_mode='one_time' WHERE billing_mode IS DISTINCT FROM 'one_time';
ALTER TABLE public.courses ALTER COLUMN billing_mode SET DEFAULT 'one_time', ALTER COLUMN billing_mode SET NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.courses'::regclass AND conname='courses_one_time_billing_only') THEN
    ALTER TABLE public.courses ADD CONSTRAINT courses_one_time_billing_only CHECK (billing_mode='one_time');
  END IF;
END $$;

UPDATE public.packages SET billing_mode='one_time' WHERE billing_mode IS DISTINCT FROM 'one_time';
ALTER TABLE public.packages ALTER COLUMN billing_mode SET DEFAULT 'one_time', ALTER COLUMN billing_mode SET NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.packages'::regclass AND conname='packages_one_time_billing_only') THEN
    ALTER TABLE public.packages ADD CONSTRAINT packages_one_time_billing_only CHECK (billing_mode='one_time');
  END IF;
END $$;

-- One-time package purchase snapshot so an approval grants exactly the included courses
-- that were selected when the student submitted the payment request.
CREATE TABLE IF NOT EXISTS public.payment_request_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_request_id uuid NOT NULL REFERENCES public.payment_requests(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(payment_request_id, course_id)
);
ALTER TABLE public.payment_request_courses ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON public.payment_request_courses FROM anon, authenticated;
GRANT SELECT ON public.payment_request_courses TO authenticated;
DROP POLICY IF EXISTS payment_request_courses_owner_admin_select ON public.payment_request_courses;
CREATE POLICY payment_request_courses_owner_admin_select ON public.payment_request_courses
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.payment_requests pr
      WHERE pr.id=payment_request_id
      AND (pr.student_id=(SELECT auth.uid()) OR (SELECT private.is_admin()))
    )
  );
GRANT SELECT ON public.payment_request_courses TO authenticated;