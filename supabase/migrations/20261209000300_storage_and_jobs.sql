begin;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values
  ('manuscripts', 'manuscripts', false, 5242880, array['application/pdf']),
  ('media-intake', 'media-intake', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create function private.can_write_manuscript(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('researcher') and split_part(object_name, '/', 1) = (select auth.uid())::text
    and char_length(split_part(object_name, '/', 2)) > 0
    and not exists (select 1 from public.submission_files f where f.object_path = object_name);
$$;

create function private.can_read_manuscript(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('platform_admin') or
    (private.has_role('researcher') and split_part(object_name, '/', 1) = (select auth.uid())::text) or
    exists (select 1 from public.submission_files f join public.submission_versions v on v.id = f.version_id
      where f.object_path = object_name and private.can_read_submission(v.submission_id));
$$;

create function private.can_read_intake(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.camps c
    where c.id::text = split_part(object_name, '/', 2) and private.can_manage_camp(c.id));
$$;

create function private.can_write_intake(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select split_part(object_name, '/', 1) = (select auth.uid())::text
    and char_length(split_part(object_name, '/', 3)) > 0
    and private.can_read_intake(object_name)
    and not exists (select 1 from public.media_intake i where i.object_path = object_name);
$$;

revoke all on function private.can_write_manuscript(text), private.can_read_manuscript(text),
  private.can_read_intake(text), private.can_write_intake(text) from public, anon, authenticated;
grant execute on function private.can_write_manuscript(text), private.can_read_manuscript(text),
  private.can_read_intake(text), private.can_write_intake(text) to authenticated, service_role;

create policy north_manuscripts_read on storage.objects for select to authenticated
  using (bucket_id = 'manuscripts' and private.can_read_manuscript(name));
create policy north_manuscripts_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'manuscripts' and private.can_write_manuscript(name));
create policy north_manuscripts_update on storage.objects for update to authenticated
  using (bucket_id = 'manuscripts' and private.can_write_manuscript(name))
  with check (bucket_id = 'manuscripts' and private.can_write_manuscript(name));
create policy north_manuscripts_delete on storage.objects for delete to authenticated
  using (bucket_id = 'manuscripts' and private.can_write_manuscript(name));

create policy north_intake_read on storage.objects for select to authenticated
  using (bucket_id = 'media-intake' and private.can_read_intake(name));
create policy north_intake_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media-intake' and private.can_write_intake(name));
create policy north_intake_update on storage.objects for update to authenticated
  using (bucket_id = 'media-intake' and private.can_write_intake(name))
  with check (bucket_id = 'media-intake' and private.can_write_intake(name));
create policy north_intake_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media-intake' and private.can_write_intake(name));

create function public.north_enqueue_job(job_kind text, job_key text, job_payload jsonb default '{}')
returns public.jobs language plpgsql set search_path = '' as $$
declare result public.jobs;
begin
  insert into public.jobs(kind, operation_key, payload) values(job_kind, job_key, job_payload)
    on conflict (operation_key) do nothing;
  select * into strict result from public.jobs where operation_key = job_key;
  if result.kind <> job_kind or result.payload <> job_payload then
    raise exception 'An operation key cannot be reused with a different job.';
  end if;
  return result;
end;
$$;

create function public.north_claim_jobs(worker uuid, batch_size integer default 10, lease_seconds integer default 60)
returns setof public.jobs language plpgsql set search_path = '' as $$
begin
  if worker is null or batch_size is null or batch_size not between 1 and 25
    or lease_seconds is null or lease_seconds not between 10 and 300 then
    raise exception 'Invalid worker, batch size or lease duration.';
  end if;
  update public.jobs set status = 'failed', worker_id = null, lease_id = null, lease_until = null,
    last_error = 'Retry limit reached.'
    where attempts >= max_attempts and (status = 'pending' or (status = 'running' and lease_until <= now()));
  return query
    with ready as (
      select id from public.jobs
      where attempts < max_attempts and ((status = 'pending' and available_at <= now())
        or (status = 'running' and lease_until <= now()))
      order by available_at, created_at, id
      for update skip locked limit batch_size
    )
    update public.jobs j set status = 'running', attempts = j.attempts + 1,
      worker_id = worker, lease_id = gen_random_uuid(), lease_until = now() + make_interval(secs => lease_seconds)
    from ready where ready.id = j.id returning j.*;
end;
$$;

create function public.north_complete_job(job_id uuid, lease uuid) returns boolean
language plpgsql set search_path = '' as $$
begin
  update public.jobs set status = 'succeeded', worker_id = null, lease_id = null, lease_until = null,
    last_error = null
    where id = job_id and status = 'running' and lease_id = lease and lease_until > now();
  return found;
end;
$$;

create function public.north_fail_job(job_id uuid, lease uuid, safe_error text) returns boolean
language plpgsql set search_path = '' as $$
begin
  update public.jobs set status = case when attempts >= max_attempts then 'failed' else 'pending' end,
    available_at = now() + make_interval(secs => least(900, 5 * power(2, least(attempts, 7)))::integer),
    worker_id = null, lease_id = null, lease_until = null, last_error = left(safe_error, 500)
    where id = job_id and status = 'running' and lease_id = lease and lease_until > now();
  return found;
end;
$$;

revoke all on function public.north_enqueue_job(text, text, jsonb),
  public.north_claim_jobs(uuid, integer, integer), public.north_complete_job(uuid, uuid),
  public.north_fail_job(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.north_enqueue_job(text, text, jsonb),
  public.north_claim_jobs(uuid, integer, integer), public.north_complete_job(uuid, uuid),
  public.north_fail_job(uuid, uuid, text) to service_role;

commit;
