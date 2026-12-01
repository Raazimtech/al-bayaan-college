-- Grant permanent course access manually from the administrator dashboard.
CREATE OR REPLACE FUNCTION private.admin_grant_course_access(p_student_id uuid,p_course_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,public,private,auth
AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT private.is_admin() THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_student_id AND role='student') THEN RAISE EXCEPTION 'Student account not found'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.courses WHERE id=p_course_id) THEN RAISE EXCEPTION 'Course not found'; END IF;
 IF EXISTS(SELECT 1 FROM public.course_entitlements WHERE student_id=p_student_id AND course_id=p_course_id AND status='active' AND (expires_at IS NULL OR expires_at>now())) THEN
   RAISE EXCEPTION 'This student already has active access to the selected course';
 END IF;
 INSERT INTO public.course_entitlements(student_id,course_id,source_payment_request_id,source_offering_type,subscription_id,starts_at,expires_at,status)
 VALUES(p_student_id,p_course_id,NULL,'admin',NULL,now(),NULL,'active');
 INSERT INTO public.audit_logs(actor_id,action,entity_type,entity_id,details)
 VALUES(auth.uid(),'course_access_granted','course_entitlement',NULL,jsonb_build_object('student_id',p_student_id,'course_id',p_course_id));
END $$;
REVOKE ALL ON FUNCTION private.admin_grant_course_access(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION private.admin_grant_course_access(uuid,uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.admin_grant_course_access(p_student_id uuid,p_course_id uuid)
RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path=pg_catalog,public,private
AS $$ SELECT private.admin_grant_course_access(p_student_id,p_course_id); $$;
REVOKE ALL ON FUNCTION public.admin_grant_course_access(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_grant_course_access(uuid,uuid) TO authenticated;