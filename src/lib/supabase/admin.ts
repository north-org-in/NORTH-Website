import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { supabaseSecretKey } from '../platform/config';
import { getSupabaseConfiguration } from './server';

/** Bypasses RLS. Call only after authorising the actor, or from a trusted worker. */
export function createSupabaseAdminClient() {
  const { url } = getSupabaseConfiguration();
  const key = supabaseSecretKey(process.env);
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
