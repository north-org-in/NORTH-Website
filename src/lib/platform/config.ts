/** Pure configuration validation. Errors identify keys, never their values. */
export type Environment = Record<string, string | undefined>;

export function featureEnabled(value: string | undefined, name: string): boolean {
  if (!value || value === 'false') return false;
  if (value === 'true') return true;
  throw new Error(`${name} must be true or false.`);
}

export function requiredValue(env: Environment, key: string): string {
  const value = env[key]?.trim();
  if (!value) throw new Error(`Missing configuration: ${key}.`);
  return value;
}

export function supabasePublicConfig(env: Environment) {
  const url = requiredValue(env, 'NEXT_PUBLIC_SUPABASE_URL');
  const key = requiredValue(env, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
  let parsed: URL;
  try { parsed = new URL(url); } catch { throw new Error('NEXT_PUBLIC_SUPABASE_URL must be a valid project URL.'); }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  if (parsed.username || parsed.password || parsed.search || parsed.hash ||
      (parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:'))) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must use HTTPS, except for local development.');
  }
  // Both the new publishable format and legacy anon keys are supported.
  if (key.startsWith('sb_secret_')) throw new Error('Use a publishable key, never a secret key, in NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
  if (key.startsWith('eyJ')) {
    try {
      const payload = JSON.parse(atob(key.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')));
      if (payload.role !== 'anon') throw new Error();
    } catch { throw new Error('The public Supabase key must be an anon or publishable key.'); }
  } else if (!key.startsWith('sb_publishable_')) {
    throw new Error('The public Supabase key must be an anon or publishable key.');
  }
  return { url: parsed.origin, key };
}

export function sanityPublicConfig(env: Environment) {
  const projectId = requiredValue(env, 'SANITY_STUDIO_PROJECT_ID');
  const dataset = requiredValue(env, 'SANITY_STUDIO_DATASET');
  if (!/^[a-z0-9]+$/.test(projectId)) throw new Error('SANITY_STUDIO_PROJECT_ID is invalid.');
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(dataset)) throw new Error('SANITY_STUDIO_DATASET is invalid.');
  return { projectId, dataset, apiVersion: '2026-12-09' };
}

export function supabaseSecretKey(env: Environment): string {
  const key = requiredValue(env, 'SUPABASE_SECRET_KEY');
  if (key.startsWith('sb_secret_')) return key;
  if (key.startsWith('eyJ')) {
    try {
      const payload = JSON.parse(atob(key.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')));
      if (payload.role === 'service_role') return key;
    } catch { /* Report the key name only, without echoing the value. */ }
  }
  throw new Error('SUPABASE_SECRET_KEY must be a server secret or legacy service_role key.');
}

export function validatePlatformEnvironment(env: Environment) {
  const supabase = featureEnabled(env.NORTH_SUPABASE_ENABLED, 'NORTH_SUPABASE_ENABLED');
  const sanity = featureEnabled(env.NORTH_SANITY_ENABLED, 'NORTH_SANITY_ENABLED');
  if (supabase) {
    supabasePublicConfig(env);
    if (env.SUPABASE_SECRET_KEY?.trim()) supabaseSecretKey(env);
  }
  if (sanity) sanityPublicConfig(env);
  return { supabase, sanity };
}
