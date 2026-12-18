# NORTH Sanity publishing guide

All nine Studio content types have public website connections. Public reads use the configured project and dataset with the published perspective and explicit draft/release exclusion. Public pages use 60-second incremental revalidation. After **Publish**, allow a refresh cycle and reload; Studio does not need to remain running, and ordinary content changes require no deployment.

## Where content appears

| Studio section | Website destination | Required editorial content |
| --- | --- | --- |
| People profiles | `/about/our-peoples`, four team categories | Name, slug, public role, category memberships |
| Research areas | `/research`, homepage, Our Focus Area, `/research/areas/{slug}`, publication area filters | Title, slug, summary, short title, icon |
| Programmes | `/programmes`, homepage programme cards, `/programmes/{slug}` | Title, slug, summary, status |
| Published research projects | `/research/projects`, `/research/projects/{slug}` | Title, slug, summary, status |
| Approved publications | `/research/publications`, related project pages | Title, slug, abstract, authors, publication date, output type |
| Community initiative stories | `/programmes/community-initiatives`, activity filters and photo gallery | Title, slug, summary, activity status, confirmed start date |
| Newsletter editions | `/newsletters`, `/newsletters/{slug}`; homepage links to the archive | Title, slug, subject, issue date |
| Public pages | `/pages`, `/pages/{slug}` | Title, slug, summary |
| Site settings | Header organisation name, footer organisation/contact details, About description, homepage metadata, public contact links | Organisation name; optional public email and description |

The footer links to Newsletter Editions and Public Pages. New research, programme, newsletter and public-page URLs resolve after publishing without another build and are added to the sitemap. Existing designed pages such as About and Careers keep their layouts; Public Pages adds pages beneath `/pages/` rather than overwriting those routes.

## Existing Research and Programme content

The original approved research priorities and proposed programmes remain as built-in defaults. To edit one, create a Sanity document with the **same slug** as its website URL. Published content replaces that default's title, summary, body and other editable fields. A different slug adds a new record. Unpublishing a replacement restores its original default; unpublishing a new record removes it. Existing stock photographs remain unchanged. Homepage expanded summaries use the Sanity summary when a priority is replaced.

On a temporary connection failure, Research and Programme defaults remain available with an availability message on their directories. New dynamic detail pages show an error if their source cannot be verified; missing records are 404. Other directories distinguish empty collections from connection failures. Site Settings safely falls back to the existing organisation details when unavailable or not yet configured.

## Rich text and relationships

Body fields support paragraphs, headings, lists, formatting and HTTP/HTTPS links. Arbitrary embedded HTML and unsafe links are excluded. Body content is displayed on research/programme detail pages, community activity details, newsletter editions and public pages. Research/programme objectives remain a separate list.

Project area and investigator references read published records. In Approved Publications, select related **Projects** to link the paper to those projects and show it on their detail pages. Optional journal, assigned DOI, approved PDF, licence and public correction/withdrawal notices appear with the publication. Internal submission IDs, revisions and camp IDs are never rendered publicly.

## Community activity photographs

1. Enter a confirmed start date and choose Upcoming, Ongoing or Completed. Add the end date and approved public locality/venue when available.
2. Add a public category to enable health-topic filtering.
3. Upload the approved cover photograph and gallery images. Every displayed image needs an image description. Captions are displayed with the images.
4. Publish the story. Its date, status, category, location and body are searchable/filterable in the existing community directory. Gallery controls allow enlargement and previous/next navigation.

Photographs are served from Sanity's CDN at responsive widths, with automatic format selection and lazy loading. Images are not embedded in the share URL or downloaded with the initial HTML. Activity details expand in place, and the gallery stays on the same short community page URL.

These are public editorial activity details. Camp registration, capacity, participant information and token generation remain operational Supabase workflows. The optional internal Camp ID is reserved for linking that workflow; publishing a story does not create a camp or open registration.

## Newsletter publishing and settings

Publishing an edition makes it visible in the archive. The homepage Browse Newsletter button links to that archive; individual edition cards appear on the newsletter page. Subject, preview text, issue date and body are shown; optional preview text falls back to the subject. This does not send a subscriber campaign or collect payments.

To add a newsletter download:

1. Open **Newsletter editions** in Studio and choose the edition.
2. Find **Newsletter PDF**, upload the final `.pdf` (or select an existing PDF asset), and click **Publish**.
3. Allow a 60-second refresh cycle and reload `/newsletters`. The card shows **Download PDF**; the edition detail page also has a download button.

The download comes directly from Sanity's CDN with its `dl` parameter, which requests a file attachment named `north-{slug}.pdf`. The PDF is fetched only when the visitor clicks. A missing, removed or invalid PDF reference shows **PDF not yet available** on the archive card; it never creates a placeholder download link. Attaching or replacing a PDF requires publishing the edition again, not redeploying website code. The PDF field is optional so existing editions remain available before a file is attached. [Sanity file-download documentation](https://www.sanity.io/docs/studio/file-type)

Maintain one Site Settings document. If multiple documents exist, the most recently updated published one is used. An absent or invalid optional email falls back to the existing office address. The organisation name is used in the utility header, footer and relevant public text. Description is used in site-level metadata and the About introduction. Other fixed legal and brand information remains in the existing institutional content file.

Only upload material approved for public release. Sanity assets have public URLs even when the parent document is a draft. Private manuscripts, registration data and subscriber addresses belong in Supabase's protected database/storage, never in these public content documents. Source changes and new schemas require code deployment; ordinary publishing does not.
