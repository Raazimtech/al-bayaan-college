DROP INDEX IF EXISTS public.payment_requests_student_submitted_idx;

DROP POLICY IF EXISTS payment_requests_admin_select
  ON public.payment_requests;
DROP POLICY IF EXISTS payment_requests_select_own_approved_student
  ON public.payment_requests;

CREATE POLICY payment_requests_select_own_or_admin
  ON public.payment_requests
  FOR SELECT
  TO authenticated
  USING (
    (SELECT private.is_admin())
    OR (
      student_id = (SELECT auth.uid())
      AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = (SELECT auth.uid())
          AND p.role = 'student'
          AND p.account_status = 'approved'
      )
    )
  );
