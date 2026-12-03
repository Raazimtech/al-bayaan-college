CREATE OR REPLACE FUNCTION private.submit_payment_request(
  p_course_id uuid,
  p_package_id uuid,
  p_payment_method_id uuid,
  p_transaction_reference text,
  p_proof_file_path text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'private', 'auth', 'storage', 'pg_catalog'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_price numeric(10,2);
  v_billing public.billing_mode;
  v_request_id uuid;
  v_course_count integer;
  v_course_ids uuid[];
  v_course_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF (p_course_id IS NULL) = (p_package_id IS NULL) THEN RAISE EXCEPTION 'Choose exactly one course or package'; END IF;
  IF length(trim(coalesce(p_transaction_reference,''))) < 4 OR length(trim(p_transaction_reference)) > 120 THEN RAISE EXCEPTION 'Enter a valid transaction reference'; END IF;
  IF p_proof_file_path IS NULL OR split_part(p_proof_file_path,'/',1) <> v_uid::text THEN RAISE EXCEPTION 'Invalid payment proof path'; END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id='payment-proofs' AND o.name=p_proof_file_path) THEN RAISE EXCEPTION 'Payment screenshot is missing'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.payment_methods pm WHERE pm.id=p_payment_method_id AND pm.is_enabled=true) THEN RAISE EXCEPTION 'Selected payment method is unavailable'; END IF;

  IF p_course_id IS NOT NULL THEN
    v_course_ids := ARRAY[p_course_id];
    SELECT c.price,c.billing_mode INTO v_price,v_billing
    FROM public.courses c WHERE c.id=p_course_id AND c.is_published=true;
  ELSE
    SELECT p.price,p.billing_mode INTO v_price,v_billing
    FROM public.packages p WHERE p.id=p_package_id AND p.is_active=true FOR SHARE;
    SELECT array_agg(pc.course_id ORDER BY pc.course_id) INTO v_course_ids
    FROM public.package_courses pc WHERE pc.package_id=p_package_id;
    IF coalesce(cardinality(v_course_ids),0)=0 THEN RAISE EXCEPTION 'This package has no confirmed course inclusions yet'; END IF;
  END IF;

  IF v_price IS NULL THEN RAISE EXCEPTION 'Selected offering is unavailable'; END IF;
  IF v_billing IS DISTINCT FROM 'one_time' THEN RAISE EXCEPTION 'Only one-time payments are enabled for this offering'; END IF;

  -- Serialize by student and included course so simultaneous submissions cannot
  -- create duplicate pending payment requests for the same course.
  FOREACH v_course_id IN ARRAY v_course_ids LOOP
    PERFORM pg_advisory_xact_lock(hashtextextended(v_uid::text || ':' || v_course_id::text, 0));
  END LOOP;
  IF p_package_id IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(v_uid::text || ':package:' || p_package_id::text, 0));
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.payment_requests pr
    WHERE pr.student_id=v_uid AND pr.status='pending'
      AND (
        (p_course_id IS NOT NULL AND pr.course_id=p_course_id)
        OR (p_package_id IS NOT NULL AND pr.package_id=p_package_id)
        OR pr.course_id = ANY(v_course_ids)
        OR EXISTS (
          SELECT 1 FROM public.payment_request_courses prc
          WHERE prc.payment_request_id=pr.id AND prc.course_id = ANY(v_course_ids)
        )
      )
  ) THEN
    RAISE EXCEPTION 'You already have a pending payment request for this course. Wait for the college to review it before submitting another.';
  END IF;

  IF p_course_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.course_entitlements ce
    WHERE ce.student_id=v_uid AND ce.course_id=p_course_id AND ce.status='active'
      AND (ce.expires_at IS NULL OR ce.expires_at > now())
  ) THEN
    RAISE EXCEPTION 'You already have access to this course.';
  END IF;

  INSERT INTO public.payment_requests(
    student_id,course_id,package_id,payment_method_id,amount,currency,
    billing_mode,transaction_reference,proof_file_path
  )
  VALUES(v_uid,p_course_id,p_package_id,p_payment_method_id,v_price,'USD',
    'one_time',trim(p_transaction_reference),p_proof_file_path)
  RETURNING id INTO v_request_id;

  IF p_package_id IS NOT NULL THEN
    INSERT INTO public.payment_request_courses(payment_request_id,course_id)
    SELECT v_request_id,pc.course_id FROM public.package_courses pc
    WHERE pc.package_id=p_package_id;
    GET DIAGNOSTICS v_course_count = ROW_COUNT;
    IF v_course_count=0 THEN RAISE EXCEPTION 'This package has no configured courses'; END IF;
  END IF;

  RETURN v_request_id;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'This transaction reference has already been submitted for the selected payment method';
END;
$function$;
