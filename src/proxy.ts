import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { featureEnabled, supabasePublicConfig } from './lib/platform/config';

/** Refreshes sessions only; every protected handler still authorises its own operation. */
export async function proxy(request: NextRequest) {
  if (!featureEnabled(process.env.NORTH_SUPABASE_ENABLED, 'NORTH_SUPABASE_ENABLED')) return NextResponse.next();
  const config = supabasePublicConfig(process.env);
  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: values => {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await client.auth.getUser();
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/admin/:path*', '/portal/:path*', '/auth/:path*'] };
