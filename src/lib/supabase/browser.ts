'use client';

import { createBrowserClient } from '@supabase/ssr';
import { supabasePublicConfig } from '../platform/config';

export function createSupabaseBrowserClient() {
  const config = supabasePublicConfig({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return createBrowserClient(config.url, config.key);
}
