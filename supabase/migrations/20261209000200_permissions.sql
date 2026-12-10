begin;

-- These helpers read authoritative database roles, never user-editable JWT metadata.
create function private.has_role(required_role public.north_role) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles r
    where r.user_id = (select auth.uid()) and r.role in (required_role, 'platform_admin'));
$$;

create function private.can_manage_camp(target_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('platform_admin') or (
    private.has_role('camp_coordinator') and exists (
      select 1 from public.staff_assignments a where a.camp_id = target_id and a.user_id = (select auth.uid())
    ));
$$;

create function private.can_review_submission(target_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.has_role('platform_admin') or (
    private.has_role('research_editor') and exists (
      select 1 from public.staff_assignments a where a.submission_id = target_id and a.user_id = (select auth.uid())
    ));
$$;

create function private.can_read_submission(target_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.submissions s where s.id = target_id and (
    s.author_id = (select auth.uid()) or private.can_review_submission(s.id) or
    (private.has_role('publisher') and s.status in ('approved','publishing','published','withdrawn'))
  ));
$$;

create function private.can_read_project(target_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.research_projects p where p.id = target_id and (
    p.owner_id = (select auth.uid()) or private.has_role('platform_admin') or
    exists (select 1 from public.project_members m where m.project_id = p.id and m.user_id = (select auth.uid())) or
    exists (select 1 from public.submission_projects sp where sp.project_id = p.id and private.can_review_submission(sp.submission_id)) or
    (private.has_role('publisher') and p.status in ('approved','active','completed','archived','withdrawn'))
  ));
$$;

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, display_name)
    values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', ''), 100))
    on conflict (id) do nothing;
  -- Every signup receives researcher only, regardless of supplied role metadata.
  insert into public.user_roles(user_id, role) values (new.id, 'researcher') on conflict do nothing;
  return new;
end;
$$;
create trigger north_create_user_profile after insert on auth.users
for each row execute function private.handle_new_user();

insert into public.profiles(id, display_name)
  select id, left(coalesce(raw_user_meta_data->>'full_name', ''), 100) from auth.users on conflict do nothing;
insert into public.user_roles(user_id, role)
  select id, 'researcher'::public.north_role from auth.users on conflict do nothing;

create function private.prevent_self_review_assignment() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.submission_id is not null and exists (
    select 1 from public.submissions s where s.id = new.submission_id and s.author_id = new.user_id
  ) then raise exception 'Authors cannot be assigned to review their own submission.'; end if;
  return new;
end;
$$;
create trigger north_no_self_review before insert or update on public.staff_assignments
for each row execute function private.prevent_self_review_assignment();

-- Deny anonymous reads and all direct application writes to workflow tables.
-- Feature mutations will use narrow RPCs or authorised server services in later phases.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles','user_roles','camps','camp_sessions','registrations','registration_events',
    'research_projects','project_members','submissions','submission_projects','submission_versions',
    'submission_files','staff_assignments','review_decisions','publication_jobs','media_intake',
    'newsletter_subscribers','subscription_events','newsletter_campaigns','campaign_recipients',
    'contributions','payment_events','jobs','webhook_events','audit_events'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on table public.%I from public, anon, authenticated', table_name);
    execute format('grant select on table public.%I to authenticated', table_name);
    execute format('grant all on table public.%I to service_role', table_name);
  end loop;
end;
$$;

create policy north_profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.has_role('platform_admin'));
grant update (display_name) on public.profiles to authenticated;
create policy north_profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy north_roles_read on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or private.has_role('platform_admin'));
create policy north_assignments_read on public.staff_assignments for select to authenticated
  using (user_id = (select auth.uid()) or private.has_role('platform_admin'));
create policy north_camps_read on public.camps for select to authenticated
  using (private.can_manage_camp(id));
create policy north_sessions_read on public.camp_sessions for select to authenticated
  using (private.can_manage_camp(camp_id));
create policy north_registrations_read on public.registrations for select to authenticated
  using (exists (select 1 from public.camp_sessions s where s.id = session_id and private.can_manage_camp(s.camp_id)));
create policy north_registration_events_read on public.registration_events for select to authenticated
  using (exists (select 1 from public.registrations r join public.camp_sessions s on s.id = r.session_id
    where r.id = registration_id and private.can_manage_camp(s.camp_id)));

create policy north_projects_read on public.research_projects for select to authenticated
  using (private.can_read_project(id));
create policy north_project_members_read on public.project_members for select to authenticated
  using (private.can_read_project(project_id));
create policy north_submissions_read on public.submissions for select to authenticated
  using (private.can_read_submission(id));
create policy north_submission_projects_read on public.submission_projects for select to authenticated
  using (private.can_read_submission(submission_id));
create policy north_versions_read on public.submission_versions for select to authenticated
  using (private.can_read_submission(submission_id));
create policy north_files_read on public.submission_files for select to authenticated
  using (exists (select 1 from public.submission_versions v where v.id = version_id and private.can_read_submission(v.submission_id)));
create policy north_reviews_read on public.review_decisions for select to authenticated
  using (exists (select 1 from public.submission_versions v join public.submissions s on s.id = v.submission_id
    where v.id = version_id and (private.can_review_submission(s.id) or
      (private.has_role('publisher') and s.status in ('approved','publishing','published','withdrawn')))));
create policy north_publication_jobs_read on public.publication_jobs for select to authenticated
  using (private.has_role('publisher'));
create policy north_media_read on public.media_intake for select to authenticated
  using (private.can_manage_camp(camp_id));

create policy north_subscribers_read on public.newsletter_subscribers for select to authenticated
  using (private.has_role('newsletter_publisher'));
create policy north_subscription_events_read on public.subscription_events for select to authenticated
  using (private.has_role('newsletter_publisher'));
create policy north_campaigns_read on public.newsletter_campaigns for select to authenticated
  using (private.has_role('newsletter_editor') or private.has_role('newsletter_publisher'));
create policy north_recipients_read on public.campaign_recipients for select to authenticated
  using (private.has_role('newsletter_publisher'));
create policy north_contributions_read on public.contributions for select to authenticated
  using (private.has_role('finance_operator'));
create policy north_payments_read on public.payment_events for select to authenticated
  using (private.has_role('finance_operator'));
create policy north_jobs_read on public.jobs for select to authenticated
  using (private.has_role('platform_admin'));
create policy north_webhooks_read on public.webhook_events for select to authenticated
  using (private.has_role('platform_admin'));
create policy north_audit_read on public.audit_events for select to authenticated
  using (private.has_role('platform_admin'));

-- Sanitised author feedback is separate from the staff-only review record.
create function public.north_submission_feedback(target_submission uuid)
returns table (id uuid, version integer, decision text, author_feedback text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select d.id, v.version, d.decision, d.author_feedback, d.created_at
  from public.review_decisions d join public.submission_versions v on v.id = d.version_id
  join public.submissions s on s.id = v.submission_id
  where s.id = target_submission and s.author_id = (select auth.uid());
$$;

create function public.north_set_user_role(target_user uuid, requested_role public.north_role, enabled boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.has_role('platform_admin') then raise exception 'Administrator permission required.' using errcode = '42501'; end if;
  if enabled is null then raise exception 'enabled must not be null.'; end if;
  -- Serialise admin changes so two concurrent demotions cannot remove every admin.
  lock table public.user_roles in share row exclusive mode;
  if not enabled and requested_role = 'platform_admin' and exists (
    select 1 from public.user_roles where user_id = target_user and role = 'platform_admin'
  ) and (select count(*) from public.user_roles where role = 'platform_admin') <= 1
  then raise exception 'The last platform administrator cannot be removed.'; end if;
  if enabled then
    insert into public.user_roles(user_id, role, granted_by) values(target_user, requested_role, auth.uid()) on conflict do nothing;
  else
    delete from public.user_roles where user_id = target_user and role = requested_role;
  end if;
  insert into public.audit_events(actor_id, action, resource_type, resource_id, details)
    values(auth.uid(), case when enabled then 'role_granted' else 'role_revoked' end, 'user', target_user::text,
      jsonb_build_object('role', requested_role));
end;
$$;

revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;
grant execute on function private.has_role(public.north_role), private.can_manage_camp(uuid),
  private.can_review_submission(uuid), private.can_read_submission(uuid), private.can_read_project(uuid)
  to authenticated, service_role;
revoke all on function public.north_set_user_role(uuid, public.north_role, boolean),
  public.north_submission_feedback(uuid) from public, anon, authenticated;
grant execute on function public.north_set_user_role(uuid, public.north_role, boolean),
  public.north_submission_feedback(uuid) to authenticated;

commit;
