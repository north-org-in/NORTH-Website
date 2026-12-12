import 'server-only';

import { cache } from 'react';
import { featureEnabled } from '../platform/config';
import { getResearchProjects as getLocalProjects } from '../content';
import { isProjectSlug, normalizeResearchProjects, projectSummaries } from '../content/research-projects';
import type { ResearchProject, ResearchProjectSummary } from '../../types/content';
import { createPublishedSanityClient } from './client';

type Status = 'ready' | 'local' | 'unavailable';
const published = `_type == "researchProject" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))`;
const fields = '_id, _type, title, slug, summary, status';

export const getResearchProjectDirectory = cache(async (): Promise<{ status: Status; records: ResearchProjectSummary[] }> => {
  if (!featureEnabled(process.env.NORTH_SANITY_ENABLED, 'NORTH_SANITY_ENABLED')) {
    return { status: 'local', records: projectSummaries(getLocalProjects()) };
  }
  try {
    const records = await createPublishedSanityClient().withConfig({ useCdn: false, timeout: 8000, maxRetries: 0 })
      .fetch<unknown>(`*[${published}] | order(_updatedAt desc, title asc) {${fields}}`, {}, { next: { revalidate: 60, tags: ['north-research-projects'] } });
    return { status: 'ready', records: projectSummaries(normalizeResearchProjects(records)) };
  } catch {
    console.error('NORTH research project directory could not be refreshed.');
    return { status: 'unavailable', records: [] };
  }
});

export const getResearchProject = cache(async (slug: string): Promise<{ status: Status; project?: ResearchProject }> => {
  if (!isProjectSlug(slug)) return { status: 'ready' };
  if (!featureEnabled(process.env.NORTH_SANITY_ENABLED, 'NORTH_SANITY_ENABLED')) {
    return { status: 'local', project: getLocalProjects().find(project => project.slug === slug) };
  }
  try {
    const record = await createPublishedSanityClient().withConfig({ useCdn: false, timeout: 8000, maxRetries: 0 })
      .fetch<unknown>(`*[${published} && slug.current == $slug][0] {
        ${fields}, body, startDate, endDate, "area": area->{title, slug}, "investigators": investigators[]->{name}
      }`, { slug }, { next: { revalidate: 60, tags: ['north-research-projects'] } });
    return { status: 'ready', project: normalizeResearchProjects(record ? [record] : [])[0] };
  } catch {
    console.error('NORTH research project could not be refreshed.');
    return { status: 'unavailable' };
  }
});
