import nextEnvironment from '@next/env';
import { validatePlatformEnvironment } from '../src/lib/platform/config.ts';

nextEnvironment.loadEnvConfig(process.cwd());
try {
  const flags = validatePlatformEnvironment(process.env);
  console.log(`Supabase: ${flags.supabase ? 'enabled; configuration valid' : 'disabled; live connection not verified'}`);
  console.log(`Sanity: ${flags.sanity ? 'enabled; configuration valid' : 'disabled; live connection not verified'}`);
  for (const key of [
    'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY',
    'SANITY_STUDIO_PROJECT_ID', 'SANITY_STUDIO_DATASET', 'SANITY_API_WRITE_TOKEN',
  ]) console.log(`${key}: ${process.env[key]?.trim() ? 'present' : 'missing'}`);
  console.log('Values are redacted. This command validates configuration, not cloud migrations or authentication.');
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Foundation configuration is invalid.');
  process.exitCode = 1;
}
