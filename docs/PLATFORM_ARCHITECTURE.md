# NORTH platform architecture

Design date: 8 December 2026. This is the implementation specification for extending the existing Next.js website. It does not mean the services have been connected or the features deployed. Follow the delivery sequence in [the implementation plan](IMPLEMENTATION_PLAN.md).

NORTH will use Sanity Free for published content and public assets, Supabase Free for accounts and operational records, and Vercel for the website and application APIs. A custom NORTH dashboard will manage registrations, research submissions and communications. Sanity Studio will remain a separate content editing area for a small group of trusted administrators.

## Confirmed scope

- People profiles grouped under Governing Board, Expert Advisory Committee, Institutional Ethics Committee and NORTH Team.
- Free camps and programme sessions with guest registration, token confirmation and staff check-in.
- Community initiative descriptions, progress updates and approved photograph galleries.
- Research projects and researcher submissions reviewed by NORTH before public release.
- A free newsletter with confirmation, unsubscribe, editorial approval and bulk delivery.
- Optional one-time contributions, initially offering INR 1 and INR 2. Contributions do not affect newsletter access or registration eligibility.

The existing primary blue #030194, cyan #00FFFF and white theme remains. Preserve existing public URLs and photographs when migrating content. A research manuscript and a newsletter edition are different content types, even though the homepage currently uses the NORTH Journal newsletter label.

## System connections

```mermaid
flowchart TD
    Visitor[Public visitor] --> Web[Next.js website on Vercel]
    Author[Researcher] --> Portal[Researcher portal]
    Staff[Authorised staff] --> Dashboard[NORTH operations dashboard]
    Portal --> API[Server APIs on Vercel]
    Dashboard --> API
    Web --> API
    Studio[Sanity Studio administrators] --> CMS[Sanity content and public assets]
    CMS --> Web
    API --> Auth[Supabase Auth]
    API --> DB[Supabase PostgreSQL]
    API --> Files[Supabase private storage]
    DB --> Jobs[Durable background jobs]
    Jobs --> CMS
    Jobs --> Email[Email delivery provider]
    API --> Pay[Optional contribution gateway]
    Pay --> Hooks[Verified webhook endpoints]
    Email --> Hooks
    CMS --> Hooks
    Hooks --> DB
    Hooks --> Cache[Public content cache invalidation]
    Cache --> Web
```

Background work will use a Supabase jobs table, bounded workers and a scheduled retry mechanism. Supabase Cron can invoke database functions or an Edge Function; it must be configured and tested during implementation. No workflow depends on an unawaited task surviving a Vercel request. [Supabase Cron](https://supabase.com/docs/guides/cron)

## Data ownership and storage

| Record | Authoritative home | Public representation |
| --- | --- | --- |
| People, memberships and biographies | Sanity | Published directory and profile pages |
| Research areas and programmes | Sanity | Published pages and navigation |
| Camp name, dates, location, sessions, capacity and registration status | Supabase | Sanitised public API response; cached descriptive pages reference the camp ID |
| Registrations, tokens, attendance and cancellations | Supabase | Only the participant's authorised confirmation; no public attendee list |
| Initiative stories, captions and galleries | Sanity | Published initiative page linked to the Supabase camp ID when relevant |
| Submitted research and project drafts, review notes and decisions | Supabase | Authorised portal and dashboard only |
| Approved project and publication content | Sanity | Public research directories and detail pages |
| Unpublished manuscript files and media awaiting approval | Private Supabase Storage | Short-lived authorised access only |
| Approved public portraits, gallery photographs and publication PDFs | Sanity assets | CDN delivery from public pages |
| Newsletter edition body and website archive | Sanity | Published edition page |
| Subscribers, confirmation evidence and local suppression state | Supabase | Only authorised staff and individual preference flows |
| Delivery contacts, suppression and delivery events | Email provider | Synchronised operational mirror; provider suppression is always respected |
| Campaign audience and approved edition snapshot | Supabase | Staff campaign history, not the public CMS |
| Contributions and payment reconciliation | Supabase plus gateway transaction IDs | Individual acknowledgement and authorised staff reports |

Shared identifiers connect systems. Camp operational fields are not editable in Sanity; the story references `camp_id`. Public project and publication records carry their originating Supabase ID and approved revision number. Private review notes never enter the public CMS.

Sanity's standard dataset assets are publicly accessible to anyone with the URL, including assets attached to unpublished records. Only upload material approved for public availability. Keep manuscripts and photographs still awaiting public approval in private Supabase Storage. [Sanity asset access](https://www.sanity.io/docs/apis-and-sdks/image-urls)

## Access and account model

Public camp registration and newsletter subscription require no account. Researchers create a Supabase Auth account. Staff accounts are invited; only the platform administrator can assign operational roles. Public profiles and login accounts are separate: a board member can have a profile without any login.

| Role | Allowed work |
| --- | --- |
| Visitor | Read published content, subscribe, register for an open session and optionally contribute |
| Researcher | Manage own drafts, upload own files, submit revisions and read feedback released to the author |
| Research editor | Access assigned submissions, request changes, record decisions and prepare approved publication snapshots |
| Publisher | Release approved snapshots, manage corrections and withdraw public records |
| Camp coordinator | Manage assigned camps, registrations, cancellations and attendance |
| Newsletter editor | Prepare editions, test campaigns and request a send |
| Newsletter publisher | Approve an edition and audience, then authorise its broadcast |
| Finance operator | View contribution reconciliation and acknowledgements without manuscript or attendee access |
| Platform administrator | Assign roles, manage system configuration and handle operational incidents |

Roles can be combined for a small team. Enforce permissions in server handlers, database Row Level Security and Storage policies, not only in navigation. Researchers cannot grant roles or set their own submission to approved. Coordinators access only assigned camps. Log privileged decisions, exports and publication actions without copying sensitive content into logs.

Sanity Free provides Administrator and Viewer roles rather than restricted Editor roles. Keep Studio access limited to trusted CMS maintainers. Other staff work through NORTH's role-controlled dashboard; any CMS mutation is performed by an authorised server action using a server-only token. Supabase roles do not automatically become Sanity roles. [Sanity plan permissions](https://www.sanity.io/pricing)

## Content and database models

### Sanity document types

| Type | Main fields |
| --- | --- |
| `person` | Stable ID, slug, name, public role, approved biography, portrait, image alt text, public contact fields and membership entries |
| Membership entry within `person` | Group key, role within group, display order and visibility; supports one person serving in multiple groups |
| `researchArea` and `programme` | Existing typed content fields, slug, description and related content |
| `researchProject` | Public project ID, source revision, title, abstract, investigators, area, progress status, dates and publication references |
| `publication` | Source submission ID and revision, slug, title, authors, affiliations, abstract, project references, output type, released date, approved PDF, licence and existing external DOI when supplied |
| `communityInitiative` | Slug, story, optional camp ID, cover, updates, approved gallery, captions and approved public outcomes |
| `newsletterIssue` | Stable edition ID, slug, issue date, subject, preview text, body and related public content |
| `siteSettings` and `page` | Approved institutional settings, navigation and editable page content |

Keep operational subscribers, contact details supplied on forms, reviewer notes and payment records out of the public dataset. The four people group keys are `board`, `advisory`, `ethics` and `team`.

### Supabase tables

| Tables | Main fields and constraints |
| --- | --- |
| `profiles`, `user_roles`, `staff_assignments` | Auth user ID, permitted profile fields, server-managed role assignments and camp or submission scope |
| `camps` | UUID, unique slug and token prefix, name, venue, timezone, operational state and dates |
| `camp_sessions` | Camp foreign key, date/time, capacity, confirmed count, next token sequence and registration window |
| `registrations` | Session foreign key, participant details, token, status, recovery-secret hash, request key and timestamps; unique session/token and unique session/request key |
| `registration_events` | Registration foreign key, actor, event type and time; records cancellation, reinstatement and check-in |
| `research_projects`, `project_members` | Private project drafts, owner, collaborators, operational status, revision and linked Sanity public record |
| `submissions`, `submission_versions` | Author, project links, immutable submitted revision, metadata snapshot, file references, decision state and timestamps |
| `submission_files`, `review_decisions` | Private object paths, hashes, file checks, assigned editor, decision, revision reviewed, private notes and feedback visible to the author |
| `publication_jobs` | Approved revision, deterministic public record ID, state, retry details and public asset references |
| `newsletter_subscribers`, `subscription_events` | Normalised email, consent source and version, confirmation-secret hash, confirmed/unsubscribed/suppressed state and provider contact ID |
| `newsletter_campaigns` | Edition revision snapshot, provider broadcast ID, audience criteria/count, approvals and send state |
| `campaign_recipients` | Campaign/subscriber relationship with a unique constraint to prevent duplicate local sends or enrolment |
| `contributions`, `payment_events` | Amount in paise, INR currency, provider IDs, captured/refunded/failed state and unique provider event ID |
| `jobs`, `webhook_events`, `audit_events` | Unique operation/event keys, attempts, retry time, lease expiry, outcome and minimal audit context |

Index foreign keys and staff filtering fields. Store dates as UTC timestamps and display camp times in Asia/Kolkata. Store money as integer paise. Normalise contact fields, but do not treat a phone number as a unique person: families can share a number. Protect guest contact details through server APIs rather than anonymous table access.

## People profiles

Use reusable `PeopleTabs`, `PersonCard` and profile detail components. Keep `/about/our-peoples`; share group selections through short fragments such as `#board` and `#team`. Optional individual pages use `/people/[slug]`.

Load portraits only for the selected group, then lazy-load cards approaching the viewport. Use responsive crops, explicit image dimensions and a CDN image loader. Start with one default group that contains approved profiles; empty groups display a clear message. A missing portrait uses a neutral initials placeholder. Membership publication does not imply any account permission.

## Camp registration and token allocation

Each public camp page references one `camp_id` and obtains current session availability from Supabase. Narrative content may be cached, but registration decisions always read authoritative database state.

The registration transaction must perform the following operations together:

1. Validate a server-approved request and check its idempotency key. A repeated key with the same request resumes the existing booking; a changed payload with the same key is rejected.
2. Lock the session row and check the opening window, operational state and remaining capacity.
3. Allocate the next token sequence, insert the registration and increment occupied capacity.
4. Insert any confirmation-email job and audit event before committing.
5. Return the confirmation only after a successful commit.

Use a token such as `NTH-C026-S1-0042`, unique within its session. Never derive it using `count(registrations) + 1`. Cancellation releases a place through the same locking rules; token numbers are not recycled. The first release has confirmed bookings and a full-session response; an automated waitlist is a later extension.

An unguessable QR reference identifies the booking for a logged-in staff scanner. It does not reveal personal details publicly. A guest recovery link uses a separate rotating secret stored as a hash; possession authorises only that booking. Exchange the secret for a scoped session, remove it from the address bar, avoid third-party scripts on the exchange page and send no-store and no-referrer responses. After browser reload, a scoped confirmation session can recover the existing booking without allocating another token. A lost confirmation can be recovered through a verified contact channel or staff help; knowing a sequential token is insufficient.

Show a printable confirmation immediately. Email is optional and cannot determine whether a registration succeeds. Coordinators can record walk-ins through the same allocator and repeated QR scans return an already-checked-in status. Walk-in assistance remains possible if a visitor has no email or smartphone.

## Initiative publication and photographs

A programme can contain many camps; a camp can have an initiative story before, during and after the event. Supabase owns registration state and the schedule; Sanity owns the story, gallery and captions. The public initiative view combines them through the stable camp ID.

The media workflow is private intake when needed, public-availability approval, compression/cropping, Sanity upload, then story publication. Uploading to Sanity already exposes the asset URL; do not use a Sanity draft as a private review folder. Publish only approved aggregate outcomes, not participant lists or registration documents.

Accept common image formats with file-size limits. Validate actual file content as well as the extension. Use alt text, captions, upload author and approval time. Resize before upload to conserve original storage, then request appropriately sized CDN variants for visitors. Gallery pages use a cover and limited initial thumbnails; larger collections paginate. Full originals can be retained in an agreed backup location outside the free production quota.

## Research projects and publishing

Keep the lifecycle of a project separate from the lifecycle of a manuscript. A project moves through draft, review, approved, publicly active and completed states, with archived or withdrawn handling where appropriate. One project can produce multiple publications; a publication may reference multiple projects.

A manuscript moves through `draft`, `submitted`, `under_review`, `changes_requested`, `approved`, `publishing` and `published`, with `rejected` and `withdrawn` outcomes. Revisions create immutable version records. Approval applies to a particular metadata and file snapshot; changing it requires another approval. Authors cannot edit a submitted snapshot or grant publication status to themselves.

Researchers upload directly to scoped private Storage destinations after a server permission check. Start with a proposed 5 MB per manuscript, restrict file types, check the real file signature and quarantine uploads until checks or editorial inspection succeed. Only authorised authors and assigned staff can obtain short-lived download links. Treat attachments as downloads rather than executing or rendering arbitrary uploaded content.

Publication crosses two systems, so it is a resumable job rather than a single distributed transaction:

1. The publisher authorises a frozen, approved revision in Supabase and creates a unique publication job.
2. The worker confirms the revision and public-release approval, uploads only the approved public PDF to Sanity and records its asset ID.
3. The worker writes the deterministic Sanity publication ID, source revision and public metadata. Retries update the same record rather than creating duplicates.
4. After verifying the public record, the worker marks the Supabase submission published and invalidates relevant public caches.
5. A failed step leaves a visible pending or failed job with a safe retry. A reconciliation task detects mismatches between the two systems.

Published versions remain identifiable. Corrections create a recorded revision; withdrawal displays a notice at the existing URL instead of silently recycling the slug. Link external publications by their existing DOI or publisher URL, and upload a PDF only when its public distribution is approved. NORTH approval alone does not assign a DOI or establish journal peer review. Operating a journal would be a separately scoped editorial system.

## Newsletter subscription and delivery

Replace the existing mailto request with an accessible subscription form. Store a pending record, issue a short-lived one-use confirmation link, then activate the subscriber after confirmation. Repeated requests receive a generic response and are rate limited. Camp signup and manuscript submission do not automatically enrol someone in the newsletter.

Keep the newsletter edition in Sanity and the audience, approvals and delivery state in Supabase. An editor freezes an edition revision, previews its website and email versions, sends a test and obtains publisher approval. Create a provider broadcast for confirmed recipients who are not unsubscribed, bounced or complained. Record the provider broadcast ID before a retry can send again. If a provider response is ambiguous, reconcile its state before attempting another send.

Include a visible unsubscribe link and the provider's required unsubscribe headers. Provider suppression takes precedence over any older local subscribed state. Verified webhooks update Supabase; a regular reconciliation checks for missed events. A failed sync must never re-enable a suppressed contact. Delivery acceptance, actual delivery and opens are separate metrics; opens are not reliable proof of readership.

Use Resend provisionally behind an email-provider adapter. Its Broadcast service handles bulk queuing and scheduling; do not send the entire audience in one Vercel request. Confirm the selected marketing contact quota at account setup. Transactional quota also covers authentication, confirmation and enquiry emails when those use the same provider. [Resend Broadcasts](https://resend.com/docs/dashboard/broadcasts/introduction)

## Optional contributions

Keep contributions independent of newsletter entitlement. Start with one-time INR checkout; recurring subscriptions are outside the initial scope. The server creates the order and stores the intended amount, currency and purpose. Verify provider signatures, captured status, expected amount and currency before confirming a contribution. A browser redirect alone never confirms payment. [Razorpay integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps)

Verified payment events are inserted once using the provider event ID. Duplicate or out-of-order events cannot create duplicate acknowledgements or revert a refund to paid. Store transaction references rather than card or UPI credentials. Staff can reconcile successful, failed and refunded contributions. Razorpay is provisional until NORTH's account and payment methods are activated; use test mode for implementation.

## Application routes and integration boundaries

| Area | Routes or operations |
| --- | --- |
| Public directories | Existing people, programmes, initiative, research project and publication URLs |
| New directory and detail pages | `/people/[slug]`, `/research/publications/[slug]`, `/newsletters`, `/newsletters/[slug]`, `/camps/[slug]` and `/programmes/community-initiatives/[slug]` |
| Guest registration | `POST /api/camps/[id]/registrations`, scoped confirmation/recovery and cancellation operations |
| Researcher portal | `/portal`, `/portal/projects`, `/portal/submissions` and authorised version/upload operations |
| Staff dashboard | `/admin/camps`, `/admin/research`, `/admin/newsletters`, `/admin/contributions` and `/admin/jobs` |
| Newsletter | Subscribe, confirm and unsubscribe endpoints with generic public responses |
| Publishing | Authorised project/publication approval and release actions with expected revision checks |
| Integration callbacks | `/api/webhooks/sanity`, `/api/webhooks/email` and `/api/webhooks/payments` |

The existing `src/lib/content/index.ts` is the public content boundary. Replace local getters with validated asynchronous adapters while preserving component contracts. Add `src/lib/sanity`, `src/lib/supabase`, feature services and shared validation. Keep provider SDK calls out of presentation components. Add versioned SQL migrations under `supabase/migrations`, and test fixtures separate from production content.

Existing project detail routes use `dynamicParams = false`, so newly published slugs would otherwise remain unavailable until a rebuild. During CMS migration, allow request-time resolution and return a real 404 for genuinely missing or unpublished records. Create the new publication detail route and update directories, sitemaps and metadata together.

Keep the installed Next.js caching model initially; do not enable Cache Components as part of the CMS migration without a separate need. Cache only published content using explicit tags and a bounded refresh interval. Authenticate and verify a Sanity webhook before invalidating caches. Use the installed version's two-argument `revalidateTag` API. Remove withdrawn content without a stale-response window; ordinary descriptive changes may use stale-while-revalidate. Never cache authenticated responses, recovery pages or final seat-allocation decisions in a shared cache.

## Reliability and operational controls

Database writes and their pending side effects share a transaction through the jobs table, called an outbox. Workers claim bounded batches with leases, use unique operation keys, retry temporary failures with backoff and expose exhausted jobs for staff action. Email and webhook delivery is at least once; unique keys make processing safe to repeat. Where provider idempotency has an expiry, reconciliation is required before retries outside that window.

Validate signatures against the raw webhook body and retain provider event IDs. Acknowledge callbacks after durable recording, then process them asynchronously. Never trust webhook-supplied user roles or prices. Use server-side schema validation, same-origin checks where appropriate, request limits and a persistent rate limiter. Current contact code depends on Upstash; replace that dependency with a tested Supabase limiter during the integration, or retain it explicitly until the replacement is ready.

Secrets stay in the deployment environment or the worker's secret store. Public project IDs and publishable keys can be exposed only where their provider allows it. Supabase privileged keys, Sanity write tokens, email keys, webhook secrets and payment secrets are server-only. Production and preview deployments use different callback URLs, data and credentials. Preview must never send to real subscribers or take live payments.

## Free plan capacity and running costs

Provider limits checked on 9 December 2026; recheck them before activating production integrations.

| Service | Relevant allowance or condition | Design consequence |
| --- | --- | --- |
| Sanity Free | 10,000 content documents, 100 GB assets, 100 GB monthly bandwidth; Administrator and Viewer roles | Public content only; track drafts and other records; restricted staff use NORTH's dashboard |
| Supabase Free | 500 MB database, 1 GB files, 50,000 monthly active Auth users, separate cached and uncached egress quotas | Keep large public assets in Sanity; limit private intake and monitor database growth |
| Resend transactional Free | 3,000 emails per month and 100 per day | On-screen camp tokens work independently; plan quota for Auth, confirmations and enquiries before promoting a large camp |
| Resend marketing | Separate contact-based allowance | Verify the account's actual marketing tier and list capacity; database subscriber capacity is not email capacity |
| Vercel | Hosting plan and included usage depend on the account | Confirm plan eligibility and limits for NORTH; do not assume hosting, email and payments are all free |

[Sanity pricing](https://www.sanity.io/pricing), [Supabase pricing](https://supabase.com/pricing), [Resend pricing](https://resend.com/pricing), [Vercel Hobby plan](https://vercel.com/docs/plans/hobby).

Sanity counts drafts and other content across datasets, while standard image and file asset documents are excluded from its document quota. Free-plan resource limits can restrict operations; storage allowance is not a promise of unlimited downloads. [Sanity quotas](https://www.sanity.io/docs/platform-management/plans-and-payments)

Supabase Free can pause after insufficient activity over seven days. Before announcing a time-sensitive camp, verify database availability and restore if needed; if guaranteed availability becomes necessary, reassess the hosting/database tier rather than using artificial keepalive requests. [Project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

## Backup and recovery

Name a platform administrator as the recovery owner. Export the Supabase database and private storage objects separately to encrypted off-site storage; do not commit them to GitHub. Export Sanity content and public assets as well. A database dump alone does not back up file binaries. Free Supabase projects need their own export process. [Supabase backups](https://supabase.com/docs/guides/platform/backups), [Sanity export](https://www.sanity.io/docs/content-lake/exporting-data).

Initial operational targets, to validate during implementation: daily data backups, a maximum 24-hour data-loss window and recovery within one working day. Take an additional backup around camp operation and publication releases. Before launch, demonstrate a restore in an isolated environment, including token counters, file references and unprocessed jobs. If these targets cannot be met on the selected free services, revise the operating commitment or tier before launch.

Record retention periods by category before accepting live submissions. Review inactive manuscripts and rejected-file retention, and retain only the minimum suppression evidence needed to avoid resubscribing someone. Set monitoring thresholds at 60% and 80% of relevant quotas and alert on failed publication jobs, email backlog, webhook failures and registration errors. An operations incident must not silently lose a successful booking.

## Delivery and acceptance

Implement incrementally behind feature switches. Preserve local-content mode while adapters are introduced, then select one authoritative provider for each module. Do not silently switch to stale local data after the CMS becomes authoritative. A CMS outage can serve an existing valid public cache; private operations fail with clear, retryable responses and never invent success.

The next document defines dependencies, implementation tasks and acceptance checks: [NORTH implementation plan](IMPLEMENTATION_PLAN.md).
