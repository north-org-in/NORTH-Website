# Sanity publishing

The live community page now reads **Community initiative stories** from Sanity. Use the [Sanity publishing guide](SANITY_CONTENT.md) for confirmed dates, status, venue, body text, approved photographs and captions. The local format below is retained only for deployments with Sanity disabled.

# Adding community initiatives and photographs

The page lives at `/programmes/community-initiatives`, under Programmes in the desktop navigation and directly in the mobile menu. It is also linked from the Programmes overview, Community Health & Outreach page, footer and sitemap.

Ongoing activities, upcoming activities, past highlights and a photo journal share this one page. The year/topic/status/search controls filter both activities and their photographs. Selecting a photograph opens a native modal with captions, credits, previous/next controls and keyboard support. No admin dashboard or browser upload service is included; content is edited through code initially, as with the rest of the website.

## Add a record

Edit `src/content/community-initiatives.ts`. Each entry follows `CommunityInitiative` in `src/types/content.ts`. Start with `published: false`; drafts are excluded by the content access layer and filtering helpers. Use the example below as a template, replacing its text and paths before publishing. This example is documentation only and is not part of the public collection.

```ts
{
  slug: 'your-initiative-slug',
  title: 'Approved initiative title',
  summary: 'A short description of the activity.',
  description: [
    'A paragraph explaining the purpose and activity.',
    'A second paragraph with any relevant details.'
  ],
  category: 'Health awareness',
  status: 'ongoing', // 'ongoing', 'upcoming' or 'completed'
  startDate: '2026-11-24',
  // endDate: '2026-12-24', // optional
  location: 'Confirmed venue and city', // optional
  cover: {
    src: '/images/community/your-initiative/cover.webp',
    alt: 'An accurate description of the cover photograph'
  },
  photos: [
    {
      src: '/images/community/your-initiative/photo-01.webp',
      alt: 'An accurate description of the photograph',
      caption: 'Context explaining the activity shown.',
      credit: 'Photograph credit, if applicable'
    }
  ],
  updates: [
    {
      date: '2026-11-24',
      title: 'An approved activity update',
      text: 'Details of the update.'
    }
  ],
  resources: [
    { title: 'Activity information', url: '/documents/your-approved-document.pdf' }
  ],
  published: false
}
```

Use a unique lowercase slug with hyphens, real ISO calendar dates (`YYYY-MM-DD`), accurate descriptions and locally hosted image paths. Do not add this hub's reserved slug `community-initiatives` to the separate Programme collection.

Status is an explicit editorial value, not inferred from dates. Update it to `completed` when an activity ends. The Year filter uses the start year. Topic and year options are derived automatically from published entries. Upcoming activities appear earliest first; ongoing and past entries appear newest first.

## Add photographs

Place optimised WebP or JPEG files under `public/images/community/<initiative-slug>/`. Use the same path without `public` in the content record. About 1600px on the longer edge is usually sufficient; avoid publishing large camera originals. Add a descriptive `alt`, context in `caption`, and a `credit` where appropriate. The cover appears on the activity card; include it in `photos` too if it should also appear in the gallery.

Only publish images with appropriate permission and avoid patient records or sensitive medical information in the images or captions. The reference site is inspiration for the page structure, not evidence that its activities were organised by NORTH.

## Publishing and future CMS

Set `published: true` after the details and images are approved. Run the checks and redeploy on Vercel; this page is statically generated. Filtering, status sections, image enlargement, captions and updates need no component changes as records are added.

The current collection is intentionally empty because no NORTH activity records or photographs have been supplied. Public visitors see clear informational empty states, not example programmes or invented photographs.

For Sanity later, add an initiative document matching `CommunityInitiative`, with image objects for cover/photos, an explicit status and a publication approval field. Resolve image URLs on the server and update the Next Image host configuration if using Sanity's CDN. Replace `getCommunityInitiatives()` with a server-side query returning the same typed records; the directory component can retain its current interface.
