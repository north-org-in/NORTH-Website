import 'server-only';

import { createClient } from '@sanity/client';
import { featureEnabled, requiredValue, sanityPublicConfig } from '../platform/config';

function configuration() {
  if (!featureEnabled(process.env.NORTH_SANITY_ENABLED, 'NORTH_SANITY_ENABLED')) {
    throw new Error('Sanity integration is disabled. Follow docs/FOUNDATION_SETUP.md.');
  }
  return sanityPublicConfig(process.env);
}

/** Public content only. No token or drafts are used for visitor requests. */
export function createPublishedSanityClient() {
  return createClient({ ...configuration(), useCdn: true, perspective: 'published' });
}

/** Only for an already authorised publisher or a trusted publication worker. */
export function createSanityWriteClient() {
  return createClient({
    ...configuration(), useCdn: false,
    token: requiredValue(process.env, 'SANITY_API_WRITE_TOKEN'), perspective: 'raw',
  });
}
