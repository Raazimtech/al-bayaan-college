CREATE OR REPLACE FUNCTION private.consume_username_auth_rate_limit(
  p_ip_hash text,
  p_action text,
  p_limit integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, private
AS $function$
DECLARE
  v_attempt_count integer;
BEGIN
  IF p_ip_hash IS NULL OR p_ip_hash !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Invalid rate-limit identity';
  END IF;
  IF p_action NOT IN ('register', 'login', 'bootstrap_admin') THEN
    RAISE EXCEPTION 'Invalid authentication action';
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 30 THEN
    RAISE EXCEPTION 'Invalid rate-limit threshold';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_ip_hash || ':' || p_action, 0)
  );

  SELECT count(*)::integer
    INTO v_attempt_count
  FROM public.username_auth_rate_limits
  WHERE ip_hash = p_ip_hash
    AND action = p_action
    AND created_at >= pg_catalog.now() - interval '15 minutes';

  IF v_attempt_count >= p_limit THEN
    RETURN false;
  END IF;

  INSERT INTO public.username_auth_rate_limits(ip_hash, action)
  VALUES (p_ip_hash, p_action);

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION private.consume_username_auth_rate_limit(text, text, integer)
  FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;
GRANT EXECUTE ON FUNCTION private.consume_username_auth_rate_limit(text, text, integer)
  TO service_role;

CREATE OR REPLACE FUNCTION public.consume_username_auth_rate_limit(
  p_ip_hash text,
  p_action text,
  p_limit integer
)
RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
SET search_path = pg_catalog, public, private
AS $function$
  SELECT private.consume_username_auth_rate_limit(p_ip_hash, p_action, p_limit);
$function$;

REVOKE ALL ON FUNCTION public.consume_username_auth_rate_limit(text, text, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_username_auth_rate_limit(text, text, integer)
  TO service_role;
