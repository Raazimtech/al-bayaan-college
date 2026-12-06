ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_review_note text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'profiles_account_review_note_length_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_account_review_note_length_check
      CHECK (
        account_review_note IS NULL
        OR char_length(btrim(account_review_note)) <= 1000
      );
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS payment_requests_student_submitted_idx
  ON public.payment_requests (student_id, submitted_at DESC);

DROP POLICY IF EXISTS payment_requests_select_own_approved_student
  ON public.payment_requests;

CREATE POLICY payment_requests_select_own_approved_student
  ON public.payment_requests
  FOR SELECT
  TO authenticated
  USING (
    student_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = (SELECT auth.uid())
        AND p.role = 'student'
        AND p.account_status = 'approved'
    )
  );
