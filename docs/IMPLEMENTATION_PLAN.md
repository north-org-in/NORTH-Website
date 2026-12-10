# NORTH platform implementation plan

Plan date: 9 December 2026. Deliver the [platform architecture](PLATFORM_ARCHITECTURE.md) in the sequence below using Sanity Free, Supabase Free and Vercel. Email delivery and optional payments are external integrations with their own allowances. This plan creates no live accounts, deploys no services and changes no existing website behaviour.

## Delivery sequence

| Phase | Result | Depends on |
| --- | --- | --- |
| 1 | Accounts, configuration and reproducible development environment | Confirmed service owners |
| 2 | Database migrations, access controls and background jobs | Phase 1 |
| 3 | Sanity adapters, media handling and people directory | Phases 1 and 2 |
| 4 | Free camp registration, tokens and staff attendance | Phases 2 and 3 |
| 5 | Camp stories and approved community galleries | Phases 3 and 4 |
| 6 | Research projects, submissions and public publishing | Phases 2 and 3 |
| 7 | Newsletter subscriptions and broadcasts | Phases 2 and 3; verified email sender |
| 8 | Optional contribution checkout and reconciliation | Phase 2; activated payment account |
| 9 | Integrated checks, restore drill and production rollout | Each enabled module complete |

Phases 6 and 7 can be scheduled in either order after their prerequisites. No calendar estimate is committed until upload volume, approval staffing and the initial camp schedule are known. Each phase can be reviewed independently and shipped behind its own feature switch.

## Phase 1 Service setup and environments

1. Assign NORTH-owned administrators and recovery contacts for GitHub, Vercel, Sanity, Supabase, the domain and email provider. Confirm the existing Vercel deployment rather than assuming it has not been deployed.
2. Create or identify the Sanity Free project and public dataset, and Supabase Free production project. Verify the final tier after any temporary trial ends.
3. Use local Supabase for development and synthetic fixtures. Use a separate staging project when available within the account's free project allowance. Protect preview data access and outbound integrations; do not point untrusted previews at production secrets.
4. Choose service regions together where available. Record the production domain, permitted origins, Auth redirect URLs and exact webhook destinations.
5. Configure a verified sender with the email provider and custom SMTP for Supabase Auth. Confirm transactional and marketing allowances before inviting users or accepting subscriptions.
6. Extend `.env.example` with placeholders only. Add public Sanity project/dataset values, server-only CMS write and preview tokens, Supabase project/publishable values, server-only privileged keys, email keys, webhook secrets and feature switches. Put real values only in secret stores and ignored local environment files.
7. Install compatible provider SDK versions, update the lockfile and read the installed Next.js guides before changing routing or caching. Keep the current framework version unless an independently justified upgrade is needed.
8. Add validation for enabled integrations. A disabled feature can be absent; an enabled feature with missing credentials must fail clearly rather than pretend to work.

Acceptance: a clean local setup starts, production secrets are absent from browser bundles and Git, and preview cannot email real subscribers or create live payments. Choose the Vercel plan against [current plan conditions](https://vercel.com/docs/plans/hobby); selecting free database and CMS plans does not guarantee a free production bill.

## Phase 2 Database and access foundation

1. Create versioned migrations for the models in the architecture, including foreign keys, unique request/event keys, timestamp fields and search indexes.
2. Enable Row Level Security and deny access by default. Add ownership policies for researcher drafts/files and assignment policies for staff. Keep guest registration records inaccessible to anonymous direct queries.
3. Implement role assignment as an administrator-only operation. Users may edit permitted profile fields but not role, approval, capacity, token or payment fields.
4. Create private Storage buckets for manuscripts and intake media, with file-type and size limits and scoped upload paths. Keep public files in Sanity.
5. Implement typed Supabase server/browser adapters and feature services. Verify staff identity at every privileged endpoint, including when a server key bypasses database policies.
6. Add the jobs outbox, worker leases, retries, webhook event deduplication and minimal audit records. Configure a bounded retry worker using Supabase Cron and an authenticated worker entry point; expose no public worker secret.
7. Implement persistent rate limiting and input validation. Migrate the contact endpoint away from its current Upstash dependency only after the replacement limiter passes its failure tests.
8. Configure backup exports, storage-object backup and a separate recovery destination. Define retention and operational owners.

Acceptance: logged-out users cannot read guest records, researcher A cannot access researcher B's files, a camp coordinator cannot access another camp, and role tampering fails. Retried jobs produce one intended result. A stale worker lease can be recovered without losing work.

## Phase 3 CMS migration and people profiles

1. Define Sanity types for people, membership entries, research areas, programmes, initiative stories, public projects, publications, newsletter editions and site settings.
2. Migrate only existing approved content. Preserve current slugs, contact values, metadata, source notes and photographs. Use neutral empty states rather than invented board members or research outputs.
3. Convert `src/lib/content/index.ts` into validated asynchronous adapters. Update callers together; do not leave synchronous consumers receiving unresolved promises.
4. Configure public asset URLs, responsive image sizes and the allowed image host. Use Sanity CDN transformations for delivery and appropriate pre-upload compression for storage.
5. Implement `PeopleTabs` and `PersonCard` at `/about/our-peoples`, including the four agreed groups, keyboard behaviour, group fragment links and responsive grids. Display only selected-group portraits and lazy-load below the viewport.
6. Add `/people/[slug]` for approved profile details when a biography exists. A public profile must not require a staff or researcher account.
7. Configure one consolidated signed CMS webhook for content changes. Invalidate the relevant tags and routes; use a bounded cache refresh as a fallback if the webhook is delayed.
8. Review current `dynamicParams = false` detail routes. Change CMS-backed pages to resolve new published slugs at request time, and preserve real 404 responses for missing or unpublished content.
9. Add feature switches to change each public module from local content to CMS content. Keep the old mode as an explicit rollback choice, not an automatic empty-result fallback.

Acceptance: a newly published record appears without a code deployment; removing it removes its public availability. Drafts and private fields are absent from page HTML and public JSON. Portraits load at suitable dimensions on mobile, tablet and desktop. Supabase application roles do not accidentally grant Studio access; Sanity Free editing remains limited to trusted administrators.

## Phase 4 Camps and guest registration

1. Build the coordinator dashboard for camp name, venue, session times, capacity, opening/closing times, status and staff assignments. Link each camp to its programme.
2. Build `/camps/[slug]` and a registration form with participant name, contact method and selected session. Collect email only if supplied; newsletter consent is a separate unchecked option. Keep clinical records outside this registration schema.
3. Implement the registration allocator as one locked database transaction. Check current capacity and state, allocate the token, insert the booking and enqueue confirmation together. Limit execution permissions on this function.
4. Generate and persist a client request key. Support safe retries after response loss, including an anonymous scoped confirmation session. Reject conflicting reuse of a request key and decide duplicate handling without treating a shared phone as one person.
5. Show the token and printable confirmation immediately after commit. Produce the staff-checkable QR code, recovery-secret exchange and scoped cancellation flow. Sequential token lookup never discloses attendee information.
6. Implement repeated-check-in handling, coordinator walk-in registration and cancellations. Use the same capacity rules for online and staff-assisted bookings; do not recycle token numbers.
7. Add bounded email jobs with delivery status visible to staff. Email failure does not roll back a successful registration. If the provider cannot confirm acceptance, display delivery pending rather than delivered.
8. Add staff-only CSV export with access logging and formula-injection protection. Provide a controlled offline attendance process for camp-day connectivity failures and reconcile it afterwards.

Acceptance: simultaneous requests for a session with one remaining place produce at most one confirmed booking. Repeating one request returns one token; cancelling releases exactly one place. Closed sessions reject registration. Email outage, shared family phone numbers, repeated QR scans, browser reload and staff walk-ins behave correctly. A confirmation cannot be recovered with a token alone.

## Phase 5 Community stories and media

1. Extend the existing community initiative content model with the stable camp ID and approved public outcomes; keep operational dates and registration state owned by Supabase.
2. Preserve the current community directory, add story pages at `/programmes/community-initiatives/[slug]` and link to the canonical camp registration page. Read current registration status through the camp API rather than a second editable copy.
3. Add private intake where review is necessary. Validate image content and file limits, record publication approval, then upload approved public versions to Sanity.
4. Add cover selection, alt text, captions, ordering, compressed variants and a thumbnail gallery with pagination or load-more controls. Avoid loading full-resolution files for every thumbnail.
5. Publish before/during/after updates to the same initiative. Completed camp reporting must not publish registration lists or private intake files.

Acceptance: one initiative persists through its camp lifecycle, unapproved assets remain private, and the gallery works on all target screens. A CMS outage can use a valid cached story while registration independently checks current database state.

## Phase 6 Research projects and publishing

1. Build researcher signup, email verification, sign-in, recovery and own-record access. Research accounts are separate from public person profiles and camp visitors.
2. Add project drafts, collaborator membership and approved public project pages. Support one project producing multiple publications and publication links to multiple projects where needed.
3. Build draft submission forms for title, abstract, author details, affiliations, output type, project references and distribution permission. Keep fields typed and validated on the server.
4. Add scoped private uploads, an initial proposed 5 MB manuscript limit, file-signature checks and quarantine. Detect unfinished uploads and remove abandoned files according to the chosen retention policy.
5. Freeze submitted revisions. Build editorial assignment, author-visible feedback, private notes, revision requests, approval and rejection. Every approval references the exact revision and file hash.
6. Implement resumable release jobs that publish only approved metadata and public PDF versions to Sanity. Use deterministic record IDs, check versions, persist progress and reconcile ambiguous external responses before retrying.
7. Add `/research/publications/[slug]`, public PDF links, author/project cross-links and corrected/withdrawn notices. Preserve existing research directories and update the sitemap and metadata.
8. Build an external-publication path for papers published elsewhere. Store their existing DOI and publisher URL; approve any PDF distribution independently.
9. Add editor/publisher audit history and job repair tools. Do not describe editorial approval as completed peer review unless the documented process supports that claim.

Acceptance: an author cannot self-approve, private notes and files cannot leak to another author, an approved snapshot cannot change silently, and repeated release jobs create one public record. Test interruption after asset upload and after CMS publication. A new slug works without a rebuild, and withdrawal preserves a notice while removing the public download as far as the chosen asset policy permits. Record that previously downloaded public files cannot be recalled.

## Phase 7 Newsletter subscriptions and broadcasts

1. Replace the homepage newsletter mailto request with a real signup form and pending subscriber records. Retain the existing visual theme and an office contact fallback.
2. Add confirmation links with hashed, expiring, single-use secrets. Rate limit requests, prevent address enumeration and test repeat confirmation and expired links.
3. Add unsubscribe and preference flows. Process provider suppressions and confirmed local requests in both directions; never reactivate a contact through an old webhook or a resubmission without fresh confirmation.
4. Configure an email provider adapter and the verified sending domain. Account for Auth SMTP, camp receipts and enquiries in transactional capacity. Verify the actual marketing contact tier before collecting a list larger than the provider can serve.
5. Add `newsletterIssue` content, the `/newsletters` archive and `/newsletters/[slug]` detail pages, accessible email templates and a frozen campaign revision. An editor sends a test; a publisher approves the edition and selected audience.
6. Create or schedule a provider Broadcast with a durable operation key and provider ID. Support safe reconciliation when the send response is lost. The provider handles bulk delivery; the application manages permission and audience correctness.
7. Implement signed delivery/contact webhooks and dashboard states for pending, accepted, delivered, bounced, complained and unsubscribed. Handle duplicate and out-of-order events. Do not treat opens as proof of readership.
8. Before a send, validate recipients, consent, suppression, provider quota and the approved edition. Include a working visible unsubscribe link and provider-required unsubscribe headers.

Acceptance: unconfirmed or suppressed contacts receive no campaign, one send request cannot create duplicate broadcasts, and an unsubscribe takes effect before subsequent audience selection. Existing camp registrations do not silently become newsletter subscriptions. Preview uses controlled test recipients only. Resend is provisional: its [transactional Free allowance](https://resend.com/pricing) is not an unlimited confirmation or newsletter service.

## Phase 8 Optional contributions

1. Activate the chosen payment account and confirm supported per month INR amounts and charges. Use sandbox keys until all acceptance checks pass.
2. Offer optional INR 1 and INR 2 amounts without restricting newsletter access. Confirm whether a custom amount is required before adding it.
3. Create payment orders on the server, persist the intended amount and currency and redirect to provider checkout.
4. Verify checkout signatures and captured payment status, then consume signed webhooks with unique event IDs. Never accept a browser success message as the payment record.
5. Build idempotent acknowledgements, refund status handling and a staff reconciliation page. Store provider references, not payment credentials. Include the feature in backup and incident procedures.

Acceptance: tampered prices, invalid signatures, failed payments, duplicate webhooks, out-of-order refunds and ambiguous provider responses cannot create a false successful contribution. A failed or declined contribution does not unsubscribe anyone.

## Phase 9 Release verification

1. Run TypeScript, lint, existing tests and the production build. Extend tests only for meaningful new behaviour and security boundaries.
2. Run concurrency and retry tests against the database, using real transactions and constraints. Use a local or isolated test database, not live camp records.
3. Test the production build on mobile, tablet and desktop. Cover keyboard tabs, focus, validation messages, photo loading, registration printing and staff check-in.
4. Extend the current route checker for new directories/detail routes and role-gated areas. Check public indexing, canonical URLs, sitemap coverage, unknown 404s and absence of private responses in shared caches.
5. Test access with logged-out, researcher A, researcher B, assigned staff and unrelated staff accounts. Inspect rendered HTML, downloaded JSON and asset URLs, not just hidden controls.
6. Exercise email and payment webhooks, provider timeouts, retries, quota exhaustion, paused database behaviour and CMS unavailability. Confirm that the jobs dashboard exposes incomplete operations.
7. Restore an encrypted database export, private objects and Sanity content in isolation. Check file references, job state and token counters; choose the final backup and retention schedule.
8. Confirm real content and approved portraits, staff ownership, provider capacity, sender configuration and support procedures. Document the selected Vercel plan and the database availability limits.
9. Roll out one module at a time, observe errors and quota usage, and keep the last working deployment available. Prefer additive migrations; rolling back application code must not destroy new registrations or published revisions.

Acceptance: every enabled module passes its phase checks, restores successfully and has an identified owner. Email delivery is tested with real controlled inboxes, payment integration is tested in provider sandbox, and no production launch claims rely only on mocked tests.

## Launch decisions and operating defaults

The core stack and user workflows are decided. The following are configuration choices to settle while implementing, not reasons to delay the architecture:

| Decision | Proposed initial default |
| --- | --- |
| People directory default group | First group with approved profiles; NORTH Team if it remains the only populated group |
| Registration identity | Guest name and contact, one record per person/session; shared family phone numbers allowed |
| Waitlist | Explicit full-session response initially; automated waitlist added later |
| Initial file limits | 5 MB manuscript; separately bounded image intake and a manual route for exceptional supporting files |
| Rejected and abandoned file retention | Choose and document periods before live intake; do not silently delete submitted material |
| Roles | Small staff team can combine roles; self-assigned elevated access remains prohibited |
| Newsletter delivery | Resend adapter provisionally, subject to confirmed marketing allowance and audience size |
| Camp receipts | Immediate printable confirmation, optional asynchronous email; SMS/WhatsApp is a separately priced extension |
| Contributions | One-time optional INR 1 or INR 2; no paywall |
| Backup targets | Daily exports plus extra camp/release backups; validate a 24-hour data-loss target and one-working-day recovery target |

## First implementation increment

Begin with Phases 1 and 2: service ownership, environment configuration, migrations, roles, private buckets and the outbox. Then connect Sanity and deliver the people directory as the first visible feature. This verifies the content pipeline before registrations, submissions and mass email depend on it.
