-- Run ONCE in the Supabase SQL editor, after applying migrations and creating
-- your own confirmed user in Authentication > Users. Replace only the email.
-- This is not a public API and must never be exposed through an application RPC.
begin;
do $$
declare
  administrator_email text := 'REPLACE_WITH_YOUR_CONFIRMED_ADMIN_EMAIL';
  administrator_id uuid;
begin
  select id into administrator_id from auth.users
    where lower(email) = lower(administrator_email) and email_confirmed_at is not null;
  if administrator_id is null then
    raise exception 'Create your confirmed Auth user and replace the bootstrap email first.';
  end if;
  lock table public.user_roles in share row exclusive mode;
  if exists(select 1 from public.user_roles where user_id = administrator_id and role = 'platform_admin') then
    raise notice 'This user is already an administrator.';
    return;
  end if;
  if exists(select 1 from public.user_roles where role = 'platform_admin') then
    raise exception 'An administrator already exists. Use the authorised role-assignment function.';
  end if;
  insert into public.user_roles(user_id, role) values (administrator_id, 'platform_admin');
  insert into public.audit_events(actor_id, action, resource_type, resource_id)
    values(administrator_id, 'administrator_bootstrapped', 'user', administrator_id::text);
end;
$$;
commit;
