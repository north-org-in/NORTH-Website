import 'server-only';

import { hasRequiredRole, isPlatformRole, type PlatformRole } from '../platform/roles';
import { createSupabaseServerClient } from './server';

export class AccessError extends Error {
  constructor(public readonly status: 401 | 403 | 503, message: string) { super(message); }
}

export async function requireUser() {
  const client = await createSupabaseServerClient();
  // getUser verifies the session with Supabase; getSession alone is not authorisation.
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw new AccessError(401, 'Sign in to continue.');
  if (!data.user.email_confirmed_at) throw new AccessError(403, 'Confirm your email address to continue.');
  return { client, user: data.user };
}

export async function requireRole(required: readonly PlatformRole[]) {
  const context = await requireUser();
  const { data, error } = await context.client.from('user_roles').select('role').eq('user_id', context.user.id);
  if (error) throw new AccessError(503, 'Permissions could not be verified.');
  const roles = (data ?? []).map(row => row.role).filter(isPlatformRole);
  if (!hasRequiredRole(roles, required)) throw new AccessError(403, 'You do not have permission for this action.');
  // Role checks are only the first gate. Feature handlers must also check assignment/ownership.
  return { ...context, roles };
}
