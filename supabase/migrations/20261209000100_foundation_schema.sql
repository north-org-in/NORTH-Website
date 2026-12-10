begin;

create schema if not exists private;
revoke all on schema private from public;
-- New migrations must opt into table/function access explicitly.
alter default privileges in schema public revoke all on tables from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

create type public.north_role as enum (
  'researcher', 'research_editor', 'publisher', 'camp_coordinator',
  'newsletter_editor', 'newsletter_publisher', 'finance_operator', 'platform_admin'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.north_role not null,
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.camps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 200),
  token_prefix text not null unique check (token_prefix ~ '^[A-Z0-9-]{2,30}$'),
  venue text not null default '',
  timezone text not null default 'Asia/Kolkata',
  status text not null default 'draft' check (status in ('draft','open','closed','completed','cancelled')),
  sanity_programme_id text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.camp_sessions (
  id uuid primary key default gen_random_uuid(),
  camp_id uuid not null references public.camps(id) on delete restrict,
  label text not null check (char_length(label) between 1 and 100),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  registration_opens_at timestamptz not null,
  registration_closes_at timestamptz not null check (registration_closes_at > registration_opens_at),
  capacity integer not null check (capacity > 0),
  confirmed_count integer not null default 0 check (confirmed_count between 0 and capacity),
  next_token bigint not null default 1 check (next_token > 0),
  status text not null default 'draft' check (status in ('draft','open','closed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (camp_id, label)
);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.camp_sessions(id) on delete restrict,
  participant_name text not null check (char_length(btrim(participant_name)) between 2 and 100),
  phone text check (phone is null or char_length(phone) between 6 and 30),
  email text check (email is null or char_length(email) <= 254),
  token text not null check (char_length(token) between 1 and 80),
  status text not null default 'confirmed' check (status in ('confirmed','cancelled','checked_in')),
  request_key uuid not null,
  request_fingerprint text not null check (request_fingerprint ~ '^[a-f0-9]{64}$'),
  recovery_secret_hash text not null check (recovery_secret_hash ~ '^[a-f0-9]{64}$'),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (phone is not null or email is not null),
  unique (session_id, token),
  unique (session_id, request_key)
);

create table public.registration_events (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete restrict,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null check (event_type in ('registered','cancelled','reinstated','checked_in')),
  created_at timestamptz not null default now()
);

create table public.research_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 3 and 300),
  description text not null default '',
  status text not null default 'draft' check (status in ('draft','submitted','under_review','changes_requested','approved','active','completed','archived','withdrawn')),
  revision integer not null default 1 check (revision > 0),
  sanity_document_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_members (
  project_id uuid not null references public.research_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 3 and 300),
  status text not null default 'draft' check (status in ('draft','submitted','under_review','changes_requested','approved','publishing','published','rejected','withdrawn')),
  current_version integer not null default 1 check (current_version > 0),
  sanity_document_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.submission_projects (
  submission_id uuid not null references public.submissions(id) on delete cascade,
  project_id uuid not null references public.research_projects(id) on delete restrict,
  primary key (submission_id, project_id)
);

create table public.submission_versions (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete restrict,
  version integer not null check (version > 0),
  metadata jsonb not null default '{}' check (jsonb_typeof(metadata) = 'object'),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (submission_id, version)
);

create table public.submission_files (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.submission_versions(id) on delete restrict,
  bucket_id text not null default 'manuscripts' check (bucket_id = 'manuscripts'),
  object_path text not null unique,
  sha256 text not null check (sha256 ~ '^[a-f0-9]{64}$'),
  byte_size bigint not null check (byte_size between 1 and 5242880),
  check_status text not null default 'quarantined' check (check_status in ('quarantined','accepted','rejected')),
  created_at timestamptz not null default now()
);

create table public.staff_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  camp_id uuid references public.camps(id) on delete cascade,
  submission_id uuid references public.submissions(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check (num_nonnulls(camp_id, submission_id) = 1),
  unique (user_id, camp_id),
  unique (user_id, submission_id)
);

create table public.review_decisions (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.submission_versions(id) on delete restrict,
  reviewer_id uuid not null references auth.users(id) on delete restrict,
  decision text not null check (decision in ('changes_requested','approved','rejected')),
  private_notes text not null default '',
  author_feedback text not null default '',
  created_at timestamptz not null default now()
);

create table public.publication_jobs (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.submission_versions(id) on delete restrict,
  public_document_id text not null unique,
  approved_snapshot jsonb not null check (jsonb_typeof(approved_snapshot) = 'object'),
  status text not null default 'pending' check (status in ('pending','publishing','published','failed')),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (version_id)
);

create table public.media_intake (
  id uuid primary key default gen_random_uuid(),
  camp_id uuid not null references public.camps(id) on delete restrict,
  uploaded_by uuid not null references auth.users(id) on delete restrict,
  object_path text not null unique,
  status text not null default 'pending' check (status in ('pending','approved','published','rejected')),
  public_asset_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email)) and char_length(email) between 3 and 254),
  status text not null default 'pending' check (status in ('pending','confirmed','unsubscribed','suppressed')),
  consent_source text not null,
  consent_version text not null,
  confirmation_secret_hash text check (confirmation_secret_hash ~ '^[a-f0-9]{64}$'),
  confirmation_expires_at timestamptz,
  confirmed_at timestamptz,
  provider_contact_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscription_events (
  id uuid primary key default gen_random_uuid(),
  subscriber_id uuid not null references public.newsletter_subscribers(id) on delete restrict,
  event_type text not null check (event_type in ('requested','confirmed','unsubscribed','suppressed')),
  source text not null,
  created_at timestamptz not null default now()
);

create table public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  issue_id text not null,
  issue_revision text not null,
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  status text not null default 'draft' check (status in ('draft','approved','scheduled','sending','sent','cancelled','failed')),
  provider_broadcast_id text unique,
  approved_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaign_recipients (
  campaign_id uuid not null references public.newsletter_campaigns(id) on delete restrict,
  subscriber_id uuid not null references public.newsletter_subscribers(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','accepted','delivered','bounced','complained','skipped')),
  provider_message_id text,
  created_at timestamptz not null default now(),
  primary key (campaign_id, subscriber_id)
);

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  amount_paise bigint not null check (amount_paise >= 100),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null default 'created' check (status in ('created','captured','failed','refunded')),
  provider_order_id text unique,
  provider_payment_id text unique,
  acknowledgement_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  contribution_id uuid references public.contributions(id) on delete restrict,
  provider_event_id text not null unique,
  event_type text not null,
  received_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (char_length(kind) between 1 and 100),
  operation_key text not null unique check (char_length(operation_key) between 1 and 200),
  payload jsonb not null default '{}' check (jsonb_typeof(payload) = 'object'),
  status text not null default 'pending' check (status in ('pending','running','succeeded','failed')),
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 5 check (max_attempts between 1 and 20),
  available_at timestamptz not null default now(),
  worker_id uuid,
  lease_id uuid,
  lease_until timestamptz,
  last_error text check (char_length(last_error) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('sanity','email','payments')),
  provider_event_id text not null,
  event_type text not null,
  status text not null default 'pending' check (status in ('pending','processed','failed')),
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  details jsonb not null default '{}' check (jsonb_typeof(details) = 'object'),
  created_at timestamptz not null default now()
);

create index camp_sessions_camp_idx on public.camp_sessions(camp_id);
create index registrations_session_idx on public.registrations(session_id, status);
create index registration_events_registration_idx on public.registration_events(registration_id);
create index research_projects_owner_idx on public.research_projects(owner_id);
create index project_members_user_idx on public.project_members(user_id);
create index submissions_author_idx on public.submissions(author_id);
create index submission_projects_project_idx on public.submission_projects(project_id);
create index submission_versions_submission_idx on public.submission_versions(submission_id);
create index submission_files_version_idx on public.submission_files(version_id);
create index staff_assignments_camp_idx on public.staff_assignments(camp_id);
create index staff_assignments_submission_idx on public.staff_assignments(submission_id);
create index review_decisions_version_idx on public.review_decisions(version_id);
create index media_intake_camp_idx on public.media_intake(camp_id);
create index subscribers_status_idx on public.newsletter_subscribers(status);
create index subscription_events_subscriber_idx on public.subscription_events(subscriber_id);
create index campaign_recipients_subscriber_idx on public.campaign_recipients(subscriber_id);
create index payment_events_contribution_idx on public.payment_events(contribution_id);
create index jobs_ready_idx on public.jobs(status, available_at, lease_until);
create index audit_events_resource_idx on public.audit_events(resource_type, resource_id);

-- Lock tables before this migration commits, even if setup stops before migration 2.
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
    execute format('grant all on table public.%I to service_role', table_name);
  end loop;
end;
$$;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles','camps','camp_sessions','registrations','research_projects',
    'submissions','publication_jobs','media_intake','newsletter_subscribers','newsletter_campaigns','contributions','jobs']
  loop
    execute format('create trigger north_touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()', table_name);
  end loop;
end;
$$;

commit;
