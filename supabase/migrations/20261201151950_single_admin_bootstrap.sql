-- First administrator bootstrap. Do not place the plaintext bootstrap code in source control.
-- This hash corresponds to the high-entropy, one-time code delivered separately to the platform owner.
CREATE TABLE IF NOT EXISTS private.admin_bootstrap_state (
 id boolean PRIMARY KEY DEFAULT true CHECK (id=true),
 token_hash text NOT NULL CHECK (token_hash ~ '^[0-9a-f]{64}$'),
 consumed_at timestamptz,
 consumed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON TABLE private.admin_bootstrap_state FROM PUBLIC, anon, authenticated;
INSERT INTO private.admin_bootstrap_state(id,token_hash)
VALUES(true,'561852b1e8ee3d476f8aa788dccceb0db422d03bd88b5189e58ce9ebe036e8f5')
ON CONFLICT(id) DO NOTHING;

CREATE OR REPLACE FUNCTION private.admin_bootstrap_available()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=pg_catalog,public,private,auth
AS $$
 SELECT auth.uid() IS NOT NULL
 AND EXISTS(SELECT 1 FROM private.admin_bootstrap_state s WHERE s.id=true AND s.consumed_at IS NULL)
 AND NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.role='admin');
$$;
REVOKE ALL ON FUNCTION private.admin_bootstrap_available() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION private.admin_bootstrap_available() TO authenticated;

CREATE OR REPLACE FUNCTION private.bootstrap_first_admin(p_code text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,public,private,auth,extensions
AS $$
DECLARE
 v_uid uuid:=auth.uid();
 v_token_hash text;
 v_consumed_at timestamptz;
 v_updated integer;
BEGIN
 IF v_uid IS NULL THEN RAISE EXCEPTION 'Sign in with the account that will become the first administrator.'; END IF;
 SELECT s.token_hash,s.consumed_at INTO v_token_hash,v_consumed_at
 FROM private.admin_bootstrap_state s WHERE s.id=true FOR UPDATE;
 IF NOT FOUND OR v_consumed_at IS NOT NULL THEN
   RAISE EXCEPTION 'The administrator bootstrap has already been used or is unavailable.';
 END IF;
 IF EXISTS(SELECT 1 FROM public.profiles p WHERE p.role='admin') THEN
   RAISE EXCEPTION 'An administrator already exists. Additional administrators cannot be created through bootstrap.';
 END IF;
 IF p_code IS NULL OR length(trim(p_code))<30 OR length(p_code)>120 THEN
   RAISE EXCEPTION 'The bootstrap code is invalid.';
 END IF;
 IF encode(extensions.digest(convert_to(trim(p_code),'UTF8'),'sha256'),'hex')<>v_token_hash THEN
   RAISE EXCEPTION 'The bootstrap code is invalid.';
 END IF;
 UPDATE public.profiles SET role='admin',updated_at=now() WHERE id=v_uid AND role='student';
 GET DIAGNOSTICS v_updated=ROW_COUNT;
 IF v_updated<>1 THEN
   RAISE EXCEPTION 'Register and sign in with a normal student account before using bootstrap.';
 END IF;
 UPDATE private.admin_bootstrap_state SET consumed_at=now(),consumed_by=v_uid
 WHERE id=true AND consumed_at IS NULL;
 INSERT INTO public.audit_logs(actor_id,action,entity_type,entity_id,details)
 VALUES(v_uid,'first_admin_bootstrapped','profile',v_uid,jsonb_build_object('bootstrap_locked',true));
END $$;
REVOKE ALL ON FUNCTION private.bootstrap_first_admin(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION private.bootstrap_first_admin(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_bootstrap_available()
RETURNS boolean LANGUAGE sql SECURITY INVOKER
SET search_path=pg_catalog,public,private
AS $$ SELECT private.admin_bootstrap_available(); $$;
CREATE OR REPLACE FUNCTION public.bootstrap_first_admin(p_code text)
RETURNS void LANGUAGE sql SECURITY INVOKER
SET search_path=pg_catalog,public,private
AS $$ SELECT private.bootstrap_first_admin(p_code); $$;
REVOKE ALL ON FUNCTION public.admin_bootstrap_available() FROM PUBLIC,anon;
REVOKE ALL ON FUNCTION public.bootstrap_first_admin(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_bootstrap_available() TO authenticated;
GRANT EXECUTE ON FUNCTION public.bootstrap_first_admin(text) TO authenticated;