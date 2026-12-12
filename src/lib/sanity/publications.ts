import 'server-only';

import { cache } from 'react';
import { featureEnabled, sanityPublicConfig } from '../platform/config';
import { getPublications as getLocalPublications } from '../content';
import { normalizePublications } from '../content/publications';
import type { Publication } from '../../types/content';
import { createPublishedSanityClient } from './client';

export const getPublicationDirectory = cache(async (): Promise<{
  status: 'ready' | 'local' | 'unavailable'; records: Publication[];
}> => {
  if (!featureEnabled(process.env.NORTH_SANITY_ENABLED, 'NORTH_SANITY_ENABLED')) {
    return { status: 'local', records: getLocalPublications() };
  }
  try {
    const config = sanityPublicConfig(process.env);
    const records = await createPublishedSanityClient().withConfig({ useCdn: false, timeout: 8000, maxRetries: 0 })
      .fetch<unknown>(`*[_type == "publication" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(publishedAt desc, title asc) {
        _id, _type, title, slug, abstract, authors, publishedAt, outputType, journal, doi, externalUrl, licence, notice,
        "projects": projects[]->{slug,title}, "area": area->{title, slug}, "pdf": approvedPdf.asset->{url, mimeType}
      }`, {}, { next: { revalidate: 60, tags: ['north-publications'] } });
    return { status: 'ready', records: normalizePublications(records, config.projectId, config.dataset) };
  } catch {
    console.error('NORTH publication directory could not be refreshed.');
    return { status: 'unavailable', records: [] };
  }
});
