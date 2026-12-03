alter table public.payment_requests
  alter column proof_file_path drop not null;

alter table public.payment_requests
  add column if not exists proof_deleted_at timestamptz,
  add column if not exists proof_deleted_by uuid references public.profiles(id) on delete set null;

create or replace function public.admin_clear_payment_proof(p_request_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_path text;
  v_status public.payment_status;
begin
  if not coalesce(private.is_admin(), false) then
    raise exception 'Administrator access required';
  end if;

  select pr.proof_file_path, pr.status
    into v_path, v_status
  from public.payment_requests as pr
  where pr.id = p_request_id
  for update;

  if not found then
    raise exception 'Payment request not found';
  end if;

  if v_status <> 'approved' then
    raise exception 'Only approved payment screenshots can be deleted';
  end if;

  if v_path is null then
    return null;
  end if;

  update public.payment_requests
  set proof_file_path = null,
      proof_deleted_at = pg_catalog.now(),
      proof_deleted_by = auth.uid()
  where id = p_request_id;

  return v_path;
end;
$function$;

revoke all on function public.admin_clear_payment_proof(uuid) from public;
revoke all on function public.admin_clear_payment_proof(uuid) from anon;
grant execute on function public.admin_clear_payment_proof(uuid) to authenticated;

do $publication$
declare
  v_table text;
begin
  if not exists (
    select 1 from pg_catalog.pg_publication
    where pubname = 'supabase_realtime'
  ) then
    raise exception 'supabase_realtime publication does not exist';
  end if;

  foreach v_table in array array[
    'profiles',
    'payment_requests',
    'course_entitlements',
    'courses',
    'course_sections',
    'lessons',
    'course_materials',
    'lesson_progress',
    'packages',
    'package_courses',
    'payment_methods',
    'site_content'
  ] loop
    if not exists (
      select 1 from pg_catalog.pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = v_table
    ) then
      execute pg_catalog.format(
        'alter publication supabase_realtime add table public.%I',
        v_table
      );
    end if;
  end loop;
end;
$publication$;
