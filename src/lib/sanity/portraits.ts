import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import type { PersonPortrait } from '../content/people.ts';

export function peoplePortrait(value: unknown, name: string, project: { projectId: string; dataset: string }): PersonPortrait | null {
  if (!value || typeof value !== 'object') return null;
  const image = value as { asset?: { _ref?: string }; alt?: unknown; lqip?: unknown };
  if (typeof image.asset?._ref !== 'string') return null;
  try {
    const src = createImageUrlBuilder(project).image(value as SanityImageSource)
      .width(560).height(700).fit('crop').quality(75).auto('format').url();
    const blurDataURL = typeof image.lqip === 'string' && image.lqip.length <= 2000 &&
      /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(image.lqip) ? image.lqip : undefined;
    return { src, alt: typeof image.alt === 'string' && image.alt.trim() ? image.alt.trim() : `Portrait of ${name}`, blurDataURL };
  } catch {
    // A removed or malformed asset must not prevent the person's details rendering.
    return null;
  }
}
