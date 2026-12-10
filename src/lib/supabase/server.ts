import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { featureEnabled, supabasePublicConfig } from '../platform/config';

export function getSupabaseConfiguration() {
  if (!featureEnabled(process.env.NORTH_SUPABASE_ENABLED, 'NORTH_SUPABASE_ENABLED')) {
    throw new Error('Supabase integration is disabled. Follow docs/FOUNDATION_SETUP.md.');
  }
  return supabasePublicConfig(process.env);
}

export async function createSupabaseServerClient() {
  const config = getSupabaseConfiguration();
  const cookieStore = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: values => {
        // Server Components cannot write cookies. Proxy refreshes protected sessions.
        // Route Handlers and Server Actions persist rotations here.
        try { values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); }
        catch { /* Read-only render; the proxy owns cookie rotation. */ }
      },
    },
  });
}
