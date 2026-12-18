# NORTH institutional website

A multi-page, responsive Next.js App Router website for Northern Organisation for Research, Therapeutics & Health. The design uses white surfaces, primary blue (#030194), cyan accents (#00FFFF), Manrope headings and Inter body text. NORTH is a not-for-profit Section 8 company. Company details are maintained in `src/content/institution.ts`.

## Run locally

Node.js 24 is recommended for the website, integration scripts and Sanity Studio.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3000. For a production build:

```sh
npm run build
npm run start
```

`next/font` downloads and self-hosts Manrope and Inter during builds; the build environment needs access to Google Fonts. Visitors make no Google Fonts requests.

To preview from another device on the same Wi-Fi, run `npm run dev:lan` and open `http://<your-PC-IPv4-address>:3000` on that device. Add the PC's current IPv4 address to `allowedDevOrigins` in `next.config.ts` if it changes. Keep the server running while previewing.

## Architecture

- `src/app`: server-rendered institutional pages, dynamic detail templates, metadata and contact endpoint.
- `src/components`: shared navigation, layout, cards, accessible native accordions, directories and enquiry form.
- `src/components/ui/button.tsx`: shadcn-style button using Radix Slot, CVA and class merging.
- `src/content`: typed institutional facts, research priorities and proposed programmes.
- `src/lib/content`: the content access boundary, including currently empty verified-content collections.
- `src/types/content.ts`: models for research areas, projects, publications, news, programmes, leadership, documents, collaborations and events.
- `src/lib/validation`: shared Zod validation.
- `src/app/globals.css`: CSS variables, Tailwind integration, responsive layout and reduced-motion rules.

Server components are the default. Dependencies are locked in `package-lock.json`. The Sanity and Supabase foundation includes provider adapters, database migrations, access controls and private file policies. All nine Studio content types connect to the public website when Sanity is configured. See [the publishing guide](docs/SANITY_CONTENT.md) for destinations, required fields and fallback behaviour. The researcher portal and operations dashboard are later implementation phases.

## Content editing

Use the [Sanity publishing guide](docs/SANITY_CONTENT.md) to manage all nine public content sections, community photographs and site settings. The newsletter archive is `/newsletters`; additional public pages appear beneath `/pages`. Publishing an edition displays it on the website; email campaign delivery is a separate workflow.

Publish organisation name, public email and description in Sanity **Site settings**. Other institutional/legal defaults and verification requirements remain in `src/content/institution.ts`. Keep unresolved contact details null until approved. Edit Research Areas and Programmes in Sanity. The files `src/content/research.ts` and `src/content/programmes.ts` provide existing defaults; a matching published slug replaces a default, while a new slug adds a page.

Manage approved projects in Sanity Studio under **Published research projects**. Provide a title, generated slug, summary and project status, then publish. Body text supports formatting, lists and external journal links. Research area, investigators and dates are optional. Listings receive summaries only; full content is fetched on the detail page. New project URLs work after publication without another code deployment, and the directory, details and sitemap revalidate every 60 seconds. The local `projects` collection remains the fallback only when Sanity is disabled.

Manage papers in Sanity Studio under **Approved publications**. Add a title, generated slug, abstract, authors, publication date and output type, then Publish. Journal, research area, existing DOI, HTTPS journal URL, approved public PDF, licence and correction/withdrawal notice are optional. The Publications page reads published records and refreshes every 60 seconds without redeploying. Year comes from the publication date; search and filters derive from the records. Drafts remain unpublished. The local `publications` collection is used only when Sanity is disabled. Add approved articles to `news` with an ISO date, category, summary and paragraph array; `/news/[slug]`, related articles and the homepage update section activate automatically. Images and SEO metadata are modelled for later editorial expansion; optional project/news cover imagery is not currently rendered. Do not insert demonstration records into public collections.

Only use institutionally approved public material. The source PDFs contain proposed objects, not proof that operations have started. The two proposed director names and titles come from the incorporation grounds; no qualifications or biographies have been inferred.

## Design tokens and components

The primary blue and cyan accent are centralised as --primary and --accent. Cyan is used for decorative highlights and on dark blue surfaces; foreground text on white uses the primary blue for contrast. The palette, borders, radii and surfaces are centralised at the top of `globals.css`; its `@theme inline` exposes selected tokens to Tailwind. Use `Container`, `Section`, `SectionHeading`, `PageHero`, `Breadcrumbs`, cards, `StatusIndicator`, `EmptyState`, `AccessibleAccordion` and `CallToAction` to keep layouts consistent. Buttons share the `.button` variants and the Radix-backed component. Navigation provides desktop research links, mobile controls, Escape dismissal and visible focus. Native accordions and selects support keyboard interaction.

## Contact service

Copy `.env.example` to `.env.local`. The public form and API are disabled unless all email and rate-limit values are configured:

- `CONTACT_API_KEY`: Resend API key, server-only.
- `CONTACT_FROM`: approved sender on a verified domain.
- `CONTACT_TO`: institutional recipient.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: durable shared rate limiting.
- `NEXT_PUBLIC_SITE_URL`: approved origin and canonical domain (absolute HTTPS URL in production).

The endpoint validates on the server with Zod, checks origin and content type, rejects honeypot submissions and oversized payloads, limits enquiries to five per hourly window, uses plain-text email, and reports success only when Resend returns an accepted message ID. The client validates before submission and announces errors and status. No messages are stored by the application. Provider acceptance does not guarantee inbox delivery. Rate limiting fails closed if the shared service is unavailable. The IP header is Vercel-specific; update it to the trusted provider header before migrating. Do not rely on an untrusted client IP header. Review provider contracts, retention and privacy notice before enabling the form. This is not a medical intake form.

## SEO and deployment

Import this repository into Vercel as a Next.js project; use `npm run build`, the default output and the Node.js runtime. Configure the official `NEXT_PUBLIC_SITE_URL` before the production build. Add contact variables only after delivery and privacy review. Redeploy after changing build-time public variables. No official domain has been assumed: absent this variable, robots disallows crawling, metadata requests no indexing, and the sitemap is empty. Next.js may warn about a missing metadata base in this mode. Each page has unique titles/descriptions; canonical URLs and the populated sitemap activate with the domain. Security headers are in `next.config.ts`. Existing unknown paths return the custom 404; there are no legacy URLs needing redirects yet.

Follow [the production deployment guide](docs/DEPLOYMENT.md) to connect the public directories to Sanity on Vercel. Configure Production and Preview environments separately, and preserve existing contact-service variables.

## Sanity and Supabase foundation

Use the [foundation setup guide](docs/FOUNDATION_SETUP.md) to create the free projects, fill the ignored local environment file, apply the three ordered migrations and bootstrap the first administrator. Run `npm run foundation:check` to validate configuration without printing secrets and `npm run test:database` to execute the migration and access-policy tests locally. The separate Sanity Studio starts with `npm run studio:dev` once its public identifiers are configured.

See the [platform architecture](docs/PLATFORM_ARCHITECTURE.md) for data ownership and workflows, and the [implementation plan](docs/IMPLEMENTATION_PLAN.md) for subsequent delivery phases. Cloud migrations and hosted Auth/Storage smoke tests are required for each new Supabase project. All nine public Studio content types have published-only website adapters. Operational dashboards, campaign sending and private review workflows remain subsequent phases.

## Verification

```sh
npm run typecheck
npm run lint
npm test
node scripts/check-routes.mjs
```

The route checker expects the production server on port 3000 and crawls internal links, checks single H1s, verifies missing records return 404 and confirms the unconfigured contact endpoint returns 503. Automated tests cover validation boundaries. Browser review covers desktop/mobile layout, navigation and directory interaction. Lighthouse scores and WCAG conformance have not been independently certified; performance and WCAG 2.2 AA remain targets.

## Assets and sources

The homepage uses four Unsplash photographs in a one-second, full-width slideshow. See [photography sources and credits](docs/HOMEPAGE_STOCK_PHOTOS.md). Mobile and tablet research cards reuse credited Unsplash photographs with expanded summaries; mobile keeps horizontal scrolling and tablet uses two columns. Programme cards stack only on mobile, with reduced-motion support. The homepage NORTH Journal section links to `/newsletters` with a Browse Newsletter button; individual editions appear in the newsletter archive. The supplied `NORTH Themes.png` informed card treatment, spacing and navy typography. Content is derived from `NORTH application.pdf` and `Grounds for Application - NORTH.pdf`. Institutional sites used only for architecture/editorial inspiration: https://www.mdrf.in/, https://www.broadinstitute.org/, https://www.sanger.ac.uk/, https://www.embl.org/. Their branding, content and assets are not reproduced.

See `CONTENT_VERIFICATION.md` before publication.

## Community initiatives

The dedicated `/programmes/community-initiatives` page combines ongoing activities, upcoming activities, past highlights and photographs. Add approved records in `src/content/community-initiatives.ts` and place images in `public/images/community/`. See [the community publishing guide](docs/COMMUNITY_INITIATIVES.md) for status updates, captions, image enlargement and draft handling. The collection starts empty; activities on the external reference website have not been attributed to NORTH.


Release update: improved responsive research cards and homepage sections.
