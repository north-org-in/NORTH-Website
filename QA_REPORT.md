# NORTH website verification

Verified on 23 November 2026 following the site-wide audit and requested palette change.

## Page validation

All 23 published pages were checked in the browser and by the HTTP route checker. The production build, TypeScript and ESLint pass. All five validation tests pass.

The HTTP checks cover unique titles, descriptions, one H1 per page, security headers, 25 internal fragments, the local research image, robots, sitemap, favicon and generated social preview. Five deliberately missing routes return HTTP 404. The unconfigured contact endpoint returns HTTP 503 and its public submit button is disabled.

News and project collections are intentionally empty. Their unpublished detail URLs are tested as 404s. No fictional records were added to populate the site.

## Mobile and desktop

Every page was inspected at 320×740, 390×844, 768×1024, 1024×900 and 1440×1000: 115 page/viewport checks. The final checks found no horizontal overflow, missing images, unlabeled visible form controls or failures in the sampled text-contrast calculation. Each page has one main H1. Browser error logs were empty at the end of the sweep.

These are browser viewport simulations, not tests on physical iOS or Android devices. Safari/Firefox certification and a full WCAG conformance assessment were not performed. Contrast checks are a targeted DOM calculation for text and backgrounds, not an independent accessibility certification.

Interaction checks passed for:

- Mobile menu opening, route dismissal and Escape focus restoration.
- Independent desktop/mobile menu state when resizing.
- Desktop Escape focus restoration and outside-click dismissal.
- All 16 keyboard-operated accordion items across About, Governance, Research and Collaborations.
- Publication search, research-area filtering and filter reset with the current empty collection.
- Project search and status selection with the current empty collection.
- News category selection.
- Collaboration enquiry category preselection.
- Disabled contact submission when services are unconfigured.
- Returning home from the custom 404 page.

## Issues resolved

- Split desktop and mobile menu state. Menus now close on route changes, outside clicks, keyboard focus leaving the navigation, and breakpoint changes. Escape returns focus to the correct visible trigger.
- Fixed dark paragraph text on the dark research section.
- Fixed the long interdisciplinary research heading overflowing a 320px viewport; adjusted heading size on very small screens.
- Corrected enquiry links to preselect an approved category, with a safe default for unsupported or repeated query parameters.
- Aligned the full-name field length with server validation.
- Scoped the loading boundary to Contact and disabled unknown dynamic slugs, preventing streamed HTTP 200 responses for missing detail pages.
- Corrected the select background rule and retained the inline no-repeat workaround.
- Set mobile form controls to 16px to avoid automatic input zoom in mobile Safari.
- Updated the laboratory image description to match the actual illustration.

## Requested colours

The primary blue is **#030194** and the accent is **#00FFFF**. White remains the dominant background. The shared CSS tokens, controls, navigation, wordmark accents, research statement, favicon and social previews use the revised palette. Cyan is reserved for decorative highlights or text on dark blue; text on white uses the primary blue to preserve contrast.

## Evidence and repeatable checks

- [Desktop homepage](output/qa/desktop-home.jpg)
- [Mobile homepage](output/qa/mobile-home.jpg)
- [All responsive measurements](output/qa/responsive-audit.json)
- [Interaction results](output/qa/interactions.json)

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. With the server running, use `node scripts/check-routes.mjs`. Set `QA_BASE_URL` to select another local server; production verification used port 3001, separately from the existing development server on port 3000.

## Remaining configuration

Live email delivery is not configured and could not be tested. Provider credentials, an institutional recipient and shared rate limiting must be supplied before enabling enquiries. The official canonical domain is also unconfigured; the build warns about a missing metadata base and previews remain unindexed. These are documented launch requirements, not claims that those services are operational.
