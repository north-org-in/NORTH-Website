export const platformRoles = [
  'researcher', 'research_editor', 'publisher', 'camp_coordinator',
  'newsletter_editor', 'newsletter_publisher', 'finance_operator', 'platform_admin',
] as const;
export type PlatformRole = typeof platformRoles[number];

export function isPlatformRole(value: unknown): value is PlatformRole {
  return typeof value === 'string' && platformRoles.some(role => role === value);
}

export function hasRequiredRole(roles: readonly PlatformRole[], required: readonly PlatformRole[]) {
  return roles.includes('platform_admin') || required.some(role => roles.includes(role));
}
