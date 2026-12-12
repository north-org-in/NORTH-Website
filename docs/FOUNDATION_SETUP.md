# NORTH foundation setup

The foundation is implemented in the repository. Each deployment must configure its Sanity and Supabase projects using the steps below. All nine Studio content types read published Sanity content when that integration is enabled. See [Sanity content publishing](SANITY_CONTENT.md) for the complete website mapping and editorial workflow.

## What is ready

- Three ordered migrations create 25 application tables, database constraints, indexes and Row Level Security.
- Eight application roles are defined independently of Sanity Studio permissions.
- Signup creates a basic researcher profile only. User-supplied role metadata cannot grant privileges.
- Authors, assigned research editors, assigned camp coordinators, newsletter staff and finance operators have distinct read permissions. Private reviewer notes are not returned through the author-feedback function.
- Direct workflow-table writes are denied to normal accounts. Future feature handlers must authorise mutations and use narrow operations; a server key bypasses RLS and must never be treated as authorisation by itself.
- An administrator-only role assignment function records an audit event and protects the last administrator from removal through that function.
- Private manuscript and media-intake buckets have file-type and 5 MB limits. Object access is scoped by owner and assignment; attached manuscripts cannot be overwritten by an author.
- Service-only job functions implement operation keys, bounded claims, leases, retry delays and exhausted-job handling. They do not yet send emails, publish documents or run automatically.
- Supabase browser/server clients, verified-user guards and published-only Sanity reads are available. Protected-route proxy refreshes cookies but does not replace authorisation in each handler.
- Nine Sanity document types define the public content foundation. No content has been migrated or uploaded.

This phase does not yet supply a researcher sign-in screen, camp registration allocator, mass-email sender, payment checkout, scheduled worker or a full staff dashboard. The database foundation supports those later phases.

## Account details to provide

The following identifiers can be shared in chat:

| Service | Details needed |
| --- | --- |
| Sanity | Project ID, dataset name, and confirmation that the project is on Free |
| Supabase | Project URL or project reference, selected region, and confirmation that the project is on Free |
| NORTH | The email address for the first application administrator |
| Vercel | Project name and confirmation of the intended production domain when deploying the integration |

Put credentials only in the ignored `.env.local` file or Vercel's environment-variable settings:

| Environment key | Where to obtain it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project connection/API settings |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable API key; a legacy anon key also works |
| `SUPABASE_SECRET_KEY` | Supabase server-side secret key, or legacy service_role key |
| `SANITY_STUDIO_PROJECT_ID` | Sanity project ID |
| `SANITY_STUDIO_DATASET` | The public dataset name, normally `production` |
| `SANITY_API_WRITE_TOKEN` | Sanity project API token with the write capability needed for authorised public publishing |

Do not share account passwords, database passwords, access tokens or secret API keys in chat. Project-console login credentials are not needed in the application. For future CLI migration access, authenticate the Supabase CLI locally or configure its credentials in the local environment, not in source files.

## Create the free projects

1. Sign in to [Sanity Manage](https://www.sanity.io/manage) using a NORTH-controlled account. Create the NORTH project and a public `production` dataset. Select Free and confirm the eventual plan if onboarding offers trial features. Record the public project ID.
2. Invite only trusted maintainers as Sanity administrators. Sanity Free provides Administrator and Viewer roles; operational staff roles live in Supabase and are not automatically Studio roles.
3. Sign in to the [Supabase dashboard](https://supabase.com/dashboard), create a Free organisation/project and choose a region suitable for NORTH. Save the database password in a password manager. Record the project URL and API keys.
4. In Supabase Auth settings, require email confirmation and configure the site URL and allowed redirect URLs for local development and the production domain. An actual sign-in flow and redirect pages will be added with the portal phase; do not advertise researcher signup yet.
5. Configure custom SMTP before opening real signup. The provider's built-in development email service is not the production newsletter service.

The official setup references are [Sanity Studio installation](https://www.sanity.io/docs/studio/installation) and [Supabase server-side clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client).

## Configure the local project

Use Node.js 24 for the website, integration scripts and Studio. Run `npm ci`. If `.env.local` does not exist, copy `.env.example` to `.env.local`; an empty local template may already have been prepared for this task. Existing values must be preserved.

Fill the six provider fields above. Keep `NORTH_SUPABASE_ENABLED=false` and `NORTH_SANITY_ENABLED=false` until the cloud setup is ready. Run:

```sh
npm run foundation:check
npm run test:database
npm run typecheck
```

The configuration command prints key names and presence only. Disabled integrations deliberately do not require credentials. Enabling an integration with incomplete public configuration fails clearly during Next.js startup.

## Apply the database migrations

These migrations are for the new NORTH Supabase project. Do not run them against a different application's database. Run the three files in order through the Supabase SQL editor, or use a locally authenticated Supabase CLI after linking the correct project:

1. `supabase/migrations/20261209000100_foundation_schema.sql`
2. `supabase/migrations/20261209000200_permissions.sql`
3. `supabase/migrations/20261209000300_storage_and_jobs.sql`

Each migration is transactional. If one fails, resolve the error before continuing; do not repeatedly apply a successful migration. A CLI workflow can use `supabase link --project-ref <public-project-reference>`, `supabase db push --dry-run`, then `supabase db push`. Do not mix manual SQL-editor application with CLI migration history without reconciling that history.

Run `supabase/verify-foundation.sql` in the SQL editor. Check all 25 application tables have RLS enabled, both buckets are private, and job functions are executable only by the service role or the privileged database owner. There must be no anonymous access to application records.

## Bootstrap the first administrator

The owner of the Supabase dashboard account is not automatically an application user. Create a NORTH application user under Authentication > Users, using the intended administrator email and verified ownership of that email. Ensure that user's email is confirmed. Do not give this password to the coding agent.

Open `supabase/bootstrap-admin.sql` in the Supabase SQL editor, replace the email placeholder there and execute it as the project database administrator. The file in Git should keep its placeholder. It grants the first `platform_admin` role and records the bootstrap in the audit log. It refuses to bootstrap a different administrator once one already exists.

Later administrators can call `north_set_user_role` through a verified, signed-in application session. A researcher cannot call it successfully. Supabase service keys are for trusted server operations, not for impersonating a user or skipping the application permission checks.

## Publications directory

In Studio, use **Approved publications**, not **Published research projects**, to add research papers to `/research/publications`. Supply a title, generated slug, abstract, at least one author, publication date and output type. Click **Publish** after approval. Journal and research-area references are optional. The year filter uses the publication date; new referenced research areas are included automatically in the filter.

Enter an existing DOI as an identifier or a `https://doi.org/` URL. An HTTPS journal URL is the fallback when no DOI is provided. Upload only a final PDF approved for public release to **Approved PDF**; it is linked from Sanity's asset CDN without downloading it on page load. Licence text and public correction/withdrawal notices appear with the paper. Never upload a manuscript awaiting review here. Listing a paper does not perform peer review or assign a DOI.

Published records refresh on requests after the 60-second cache interval; allow a refresh cycle and reload. Content changes need no code deployment, and Studio need not remain running. Drafts and incomplete records stay hidden. Connection failures show an availability message rather than an empty publication count. No write token or Supabase key is needed for this public page.

## Start Sanity Studio

### Our Peoples directory

The `/about/our-peoples` page reads published `person` documents from the configured Sanity project. Choose one or more **Team categories** in each profile, set the order within each group, and publish when approved. The groups are Governing Board, Expert Advisory Committee, Institutional Ethics Committee and NORTH Team. Drafts, unassigned records and incomplete profiles do not appear publicly. A person may belong to multiple groups.

Upload an approved portrait, add its image description, and use Sanity's crop/hotspot controls to position the face. The directory uses responsive, lazy-loaded images from Sanity's image CDN, including crop/hotspot, automatic format selection and a small blur placeholder where available. Only the active category renders image elements. Missing or failed images show initials without shifting the card layout.

The page and public data request revalidate every 60 seconds. Following publication, allow a revalidation cycle and refresh the page. There is no draft-preview or publish webhook in this phase. Category selection keeps the same short page URL.

With Sanity enabled, an empty published collection shows an empty directory, and a failed fetch shows an availability message. The previous approved local profile is used only when the Sanity integration is disabled. No write token or private Supabase information is used for public directory requests.

### Research projects

`/research/projects`, its detail pages and the sitemap read published `researchProject` documents. A title, generated slug, summary and status are required. The published version appears even while newer draft edits are pending; private drafts and release versions are excluded. Body text keeps supported formatting and safe HTTP(S) links. Optional published investigator references, research area and dates are displayed without inferring a principal investigator.

Only summary fields are sent to the client-side search/filter directory. Each detail page fetches its own full body. Slugs are resolved on demand, including projects first published after deployment. Unknown and unpublished slugs return 404, while provider failures are reported as availability errors. Directory data, project pages and sitemap revalidate every 60 seconds.

### Open the Studio

After the public Sanity identifiers are configured, run:

```sh
npm run studio:dev
```

The Studio uses its own Sanity sign-in and is separate from Supabase Auth. Start with trusted content maintainers only. `npm run studio:schema` extracts the local content schema for review; it does not publish content. No Studio route is inserted into the public website during this foundation phase.

Never upload private manuscripts or photographs awaiting public-release approval to Sanity: ordinary Sanity dataset assets are public by URL, even if the containing content is a draft. Private review files belong in the Supabase private buckets. [Sanity asset visibility](https://www.sanity.io/docs/apis-and-sdks/image-urls)

## Enable and smoke test

After migrations and administrator bootstrap, set `NORTH_SUPABASE_ENABLED=true` locally and restart Next.js. Set `NORTH_SANITY_ENABLED=true` after the Sanity project and keys are correct. Run the configuration check again. With Sanity enabled, all nine public Studio sections read published cloud content. Research/Programme defaults remain available until replaced by published documents with matching slugs. Operational registration, review and email campaign workflows remain separate.

Before production deployment, test real hosted Auth and Storage with controlled accounts: anonymous, researcher A, researcher B, assigned coordinator and editor. Confirm cross-user denial, role assignment restrictions, file MIME/size enforcement, signed download links and cookie rotation. The automated embedded PostgreSQL tests execute migrations and RLS, but they do not replace these hosted API checks or a multi-connection load test.

Keep privileged keys out of the browser and public previews. Do not expose the `private` schema through the Data API. Existing policies from an unrelated project can combine with these policies; use the dedicated NORTH project and inspect its Storage policies.

## Running the foundation checks

```sh
npm run foundation:check
npm run test:database
npm test
npm run lint
npm run typecheck
npm run build
```

Database tests run the three real migration files in embedded PostgreSQL, with a small model of Supabase's Auth and Storage catalogue. They verify RLS, role escalation denial, private editorial notes, scoped file access and job leases. They require neither a real project nor Docker and never contact the cloud.

The Studio release and provider SDKs are pinned in the lockfile. Targeted dependency overrides update affected CLI/archive/parser packages: adm-zip, tar, js-yaml under Vercel frameworks, minimatch under oclif, and uuid under typeid-js. Keep these until upstream ranges include patched versions. After changing them, rerun the audit, Studio schema extraction and application checks; do not remove an override only to silence a dependency warning.

Before an active camp, verify the Free database has not been paused. Arrange encrypted database and file backups and a restore test before accepting real registrations or manuscripts. [Supabase project pausing](https://supabase.com/docs/guides/platform/free-project-pausing), [backup guidance](https://supabase.com/docs/guides/platform/backups).
