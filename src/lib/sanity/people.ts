import 'server-only';

import { featureEnabled, sanityPublicConfig } from '../platform/config';
import { normalizePeople, type PeopleDirectoryData } from '../content/people';
import { createPublishedSanityClient } from './client';
import { peoplePortrait } from './portraits';

export const PEOPLE_QUERY = `*[_type == "person" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(name asc) {
  _id, _type, name, publicRole, publicEmail,
  memberships[]{group, role, displayOrder},
  body[_type == "block"]{"text": array::join(children[_type == "span"].text, "")},
  portrait{asset, alt, crop, hotspot, "lqip": asset->metadata.lqip}
}`;

export async function getPeopleDirectory(): Promise<PeopleDirectoryData> {
  if (!featureEnabled(process.env.NORTH_SANITY_ENABLED, 'NORTH_SANITY_ENABLED')) {
    // Preserve the existing approved profile in deployments that haven't connected the CMS yet.
    return { status: 'local', people: [{
      id: 'north-adarsh-bhardwaj', name: 'Adarsh Bhardwaj',
      role: 'Vice President – Operations & Digital Strategy', email: 'operations@north.org.in',
      biography: [], memberships: [{ group: 'team', role: '', displayOrder: 0 }], portrait: null,
    }] };
  }
  try {
    const project = sanityPublicConfig(process.env);
    const records = await createPublishedSanityClient().withConfig({ useCdn: false, timeout: 8000, maxRetries: 0 })
      .fetch<unknown>(PEOPLE_QUERY, {}, { next: { revalidate: 60, tags: ['north-people'] } });
    return { status: 'ready', people: normalizePeople(records, (image, name) => peoplePortrait(image, name, project)) };
  } catch {
    // Never log the SDK's request object: it may contain credentials in future adapters.
    console.error('NORTH people directory could not be refreshed.');
    return { status: 'unavailable', people: [] };
  }
}
