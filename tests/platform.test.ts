import test from 'node:test';
import assert from 'node:assert/strict';
import { featureEnabled, sanityPublicConfig, supabasePublicConfig, supabaseSecretKey, validatePlatformEnvironment } from '../src/lib/platform/config.ts';
import { hasRequiredRole, isPlatformRole } from '../src/lib/platform/roles.ts';

test('disabled providers need no credentials and invalid flags fail closed', () => {
  assert.deepEqual(validatePlatformEnvironment({}), { supabase: false, sanity: false });
  assert.equal(featureEnabled('false', 'TEST'), false);
  assert.throws(() => featureEnabled('yes', 'TEST'));
  assert.throws(() => validatePlatformEnvironment({ NORTH_SUPABASE_ENABLED: 'true' }), /NEXT_PUBLIC_SUPABASE_URL/);
  assert.throws(() => validatePlatformEnvironment({ NORTH_SANITY_ENABLED: 'true' }), /SANITY_STUDIO_PROJECT_ID/);
});

test('public Supabase configuration rejects privileged keys and insecure remote URLs', () => {
  const config = { NEXT_PUBLIC_SUPABASE_URL: 'https://example.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test' };
  assert.equal(supabasePublicConfig(config).url, config.NEXT_PUBLIC_SUPABASE_URL);
  assert.throws(() => supabasePublicConfig({ ...config, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_private' }));
  assert.throws(() => supabasePublicConfig({ ...config, NEXT_PUBLIC_SUPABASE_URL: 'http://example.org' }));
  assert.equal(supabasePublicConfig({ ...config, NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' }).url, 'http://127.0.0.1:54321');
  const serviceKey = `eyJheader.${btoa(JSON.stringify({ role: 'service_role' }))}.signature`;
  assert.throws(() => supabasePublicConfig({ ...config, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: serviceKey }));
});

test('configuration errors never print supplied secrets', () => {
  const secret = 'do-not-disclose';
  try { supabasePublicConfig({ NEXT_PUBLIC_SUPABASE_URL: secret, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: secret }); }
  catch (error) { assert.equal(String(error).includes(secret), false); }
});

test('server configuration rejects publishable and legacy anon keys', () => {
  assert.equal(supabaseSecretKey({ SUPABASE_SECRET_KEY: 'sb_secret_test' }), 'sb_secret_test');
  assert.throws(() => supabaseSecretKey({ SUPABASE_SECRET_KEY: 'sb_publishable_test' }));
  const anon = `eyJheader.${btoa(JSON.stringify({ role: 'anon' }))}.signature`;
  assert.throws(() => supabaseSecretKey({ SUPABASE_SECRET_KEY: anon }));
  const service = `eyJheader.${btoa(JSON.stringify({ role: 'service_role' }))}.signature`;
  assert.equal(supabaseSecretKey({ SUPABASE_SECRET_KEY: service }), service);
});

test('Sanity configuration validates public identifiers', () => {
  assert.equal(sanityPublicConfig({ SANITY_STUDIO_PROJECT_ID: 'test123', SANITY_STUDIO_DATASET: 'production' }).dataset, 'production');
  assert.throws(() => sanityPublicConfig({ SANITY_STUDIO_PROJECT_ID: 'test/invalid', SANITY_STUDIO_DATASET: 'production' }));
});

test('roles are explicit and unrelated staff permissions never imply publishing', () => {
  assert.equal(isPlatformRole('publisher'), true);
  assert.equal(isPlatformRole('owner'), false);
  assert.equal(hasRequiredRole(['researcher'], ['publisher']), false);
  assert.equal(hasRequiredRole(['camp_coordinator'], ['publisher']), false);
  assert.equal(hasRequiredRole(['publisher'], ['publisher']), true);
  assert.equal(hasRequiredRole(['platform_admin'], ['publisher']), true);
});
