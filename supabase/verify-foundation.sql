-- Read-only verification. Run as project administrator after the migrations.
select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' order by c.relname;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets where id in ('manuscripts','media-intake');

select routine_name, grantee, privilege_type from information_schema.routine_privileges
where routine_schema = 'public' and routine_name like 'north_%'
order by routine_name, grantee;

select role, count(*) from public.user_roles group by role order by role;
