# NORTH homepage slideshow images

Created with the built-in ImageGen tool, not the CLI/API fallback. Four original 1672×941 images were generated separately, inspected, and optimised as WebP at quality 86. The four WebP files total approximately 333 KB before Next.js responsive image optimisation. They are illustrative assets, not photographs of NORTH facilities or staff.

## Saved assets

- `public/images/hero/microscope.webp` — biomedical discovery.
- `public/images/hero/pipette.webp` — careful scientific enquiry.
- `public/images/hero/cells.webp` — understanding human health.
- `public/images/hero/research-team.webp` — scientific collaboration.

The production website uses these workspace copies, with no dependency on the generator's private output folder. Original PNGs remain in the generator's output folder. `scripts/prepare-hero-images.mjs` records the local source-to-asset mapping used for optimisation.

## Final prompts

The exact shared instruction below was prepended to each scene prompt:

> Create a photorealistic editorial photograph for a medical research organisation's homepage background slideshow. Very wide landscape composition, ideally 16:9. Premium scientific photography, believable equipment and anatomy, natural material textures, controlled deep royal blue #030194 colour treatment with subtle #00FFFF cyan accent lighting and clean white laboratory materials. The left 45 percent should be calm, dark blue, low-detail negative space suitable for white website text; place the main subject on the right half, with safe cropping for a vertical mobile viewport. Soft light, realistic depth of field. No words, no numbers, no logos, no watermarks, no UI, no collage, no borders. This is illustrative scientific imagery, not documentation of a real institution.

### Microscope

> A close editorial view of a modern optical research microscope in a pristine biomedical laboratory, microscope objective and stage sharply detailed on the right, laboratory glass and quiet equipment in soft focus, blue shadowed left foreground. Cinematic yet authentic.

### Pipette

> A close-up of anatomically correct blue nitrile-gloved hands using a single pipette above a standard multiwell laboratory plate, correct pipette handling, lab coat sleeve, modern white research bench. Main action on the right, clean defocused deep blue laboratory space on the left.

### Cells

> An artistic scientific microscopy-inspired visual of translucent cellular structures suspended in deep royal blue, cyan outlines and realistic organic texture. Tasteful scientific visualisation rather than a diagnostic image, no labels. Structures concentrated at the right and lower-right, quiet dark blue space on the left. No glowing fantasy particles or excessive ornament.

### Research team

> Two adult scientists in white laboratory coats and safety eyewear reviewing an out-of-focus laboratory monitor on the right half of a modern medical research lab. Candid collaborative working posture, unbranded equipment, no legible screen text, quiet blue foreground on the left. Realistic human features and hands, restrained cyan instrument indicator lights.

## Integration

`src/content/hero-slides.ts` defines the four assets, image descriptions, crop positions and the 1000ms interval. `src/components/home-hero.tsx` displays them behind stable homepage copy. A duplicate of the opening image enables an uninterrupted forward loop and is hidden from assistive technology.

All four images are eagerly loaded before autoplay begins, with the first image prioritised. Autoplay pauses on mouse hover, keyboard interaction, manual selection or an inactive tab. The Play/Pause control allows an explicit restart. Reduced-motion preferences disable autoplay and transitions; manual navigation remains available. Navigation dots, previous/next buttons, arrow keys and horizontal touch swipes are supported.

Verification: build, TypeScript and lint pass; the existing five tests pass; the 23-page route check passes. In-browser timing across two loops measured 935–1069ms between observed slide changes (the configured timer is 1000ms; polling introduces measurement variation). Manual selection, wraparound, pause, keyboard controls, reduced-motion behaviour and image loading were checked. Homepage widths of 320, 390, 768, 1024 and 1440px showed no horizontal overflow.
