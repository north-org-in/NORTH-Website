# NORTH production deployment

The custom domain redirects `north.org.in` to `www.north.org.in`. Deploy the existing NORTH repository to its existing Vercel project, preserving its domains, Git integration, contact configuration and production branch.

## Public people directory

Set these variables in the Vercel project's **Production** environment before deploying the updated code:

```dotenv
NEXT_PUBLIC_SITE_URL=https://www.north.org.in
NORTH_SANITY_ENABLED=true
SANITY_STUDIO_PROJECT_ID=wj4vu7kl
SANITY_STUDIO_DATASET=production
```

The directory uses token-free, published-only reads. `SANITY_API_WRITE_TOKEN` is not required by the public people page and must never be put in a browser-visible variable. Keep `.env.local` out of Git and out of uploaded deployment source. Configure any future server publishing token separately when those workflows are implemented.

Supabase is not needed to display people profiles. Leave its production integration disabled unless the separate operational backend has been configured and verified there. Do not transfer privileged Supabase keys merely to enable the public directory.

Deploy the updated commit through the project's existing Git production workflow. Environment changes take effect on a new deployment; a deployment built before these values were added must be redeployed. Studio itself remains separately hosted; its local server is not needed for the production website to read Sanity Cloud.

## Verify the release

1. Confirm Vercel reports the deployment Ready and assigned to `www.north.org.in`.
2. Open `/about/our-peoples`. Check the four categories, the published NORTH Team profile, public contact address and the portrait if one is attached.
3. Check category switching, keyboard focus and the layout at phone, tablet and desktop widths. An unpublished profile must not appear.
4. Verify the apex redirects to the same canonical page and that canonical metadata, robots and sitemap use the production domain.
5. Check browser errors and confirm no private provider credentials are present in HTML or client scripts.

People data and the page revalidate every 60 seconds. After publishing a change, allow a refresh cycle and reload; ordinary content edits do not require a code deployment. New schemas or website features do require deploying their updated code.

If a release fails, keep or restore the previous successful production deployment through Vercel. Inspect the failed build/runtime logs before retrying; never resolve an environment problem by embedding credentials in source code.
