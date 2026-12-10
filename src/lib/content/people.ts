export const PEOPLE_GROUPS = [
  { id: 'board', label: 'Governing Board', description: 'Stewardship, accountability and institutional direction.' },
  { id: 'advisory', label: 'Expert Advisory Committee', description: 'Independent perspectives to inform our scientific direction.' },
  { id: 'ethics', label: 'Institutional Ethics Committee', description: 'A commitment to ethical research and participant wellbeing.' },
  { id: 'team', label: 'NORTH Team', description: 'The people building NORTH’s work and its shared purpose.' },
] as const;

export type PeopleGroup = typeof PEOPLE_GROUPS[number]['id'];
export type PersonPortrait = { src: string; alt: string; blurDataURL?: string };
export type PersonMembership = { group: PeopleGroup; role: string; displayOrder: number };
export type Person = {
  id: string;
  name: string;
  role: string;
  email: string;
  biography: string[];
  memberships: PersonMembership[];
  portrait: PersonPortrait | null;
};
export type PeopleDirectoryData = { status: 'ready' | 'local' | 'unavailable'; people: Person[] };

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function text(value: unknown) { return typeof value === 'string' ? value.trim() : ''; }

export function isPeopleGroup(value: unknown): value is PeopleGroup {
  return PEOPLE_GROUPS.some(group => group.id === value);
}

/** Defend against incomplete CMS records and never expose drafts via a public directory. */
export function normalizePeople(
  records: unknown,
  portraitFor: (value: unknown, name: string) => PersonPortrait | null = () => null,
): Person[] {
  if (!Array.isArray(records)) return [];
  const people = new Map<string, Person>();
  for (const value of records) {
    const row = record(value);
    const id = text(row._id), name = text(row.name), role = text(row.publicRole);
    if (!id || /^(drafts|versions)\./.test(id) || !name || !role || (row._type && row._type !== 'person')) continue;
    const memberships = new Map<PeopleGroup, PersonMembership>();
    for (const item of Array.isArray(row.memberships) ? row.memberships : []) {
      const membership = record(item);
      if (!isPeopleGroup(membership.group) || memberships.has(membership.group)) continue;
      memberships.set(membership.group, {
        group: membership.group,
        role: text(membership.role),
        displayOrder: typeof membership.displayOrder === 'number' && Number.isFinite(membership.displayOrder)
          ? Math.max(0, membership.displayOrder) : 0,
      });
    }
    // A person must be explicitly assigned to a group; never infer board/committee membership.
    if (!memberships.size) continue;
    const email = text(row.publicEmail);
    people.set(id, {
      id, name, role,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
      biography: (Array.isArray(row.body) ? row.body : []).map(block => text(record(block).text)).filter(Boolean),
      memberships: [...memberships.values()],
      portrait: portraitFor(row.portrait, name),
    });
  }
  return [...people.values()];
}

export function peopleInGroup(people: Person[], group: PeopleGroup) {
  return people.filter(person => person.memberships.some(membership => membership.group === group))
    .sort((a, b) => {
      const order = (person: Person) => person.memberships.find(membership => membership.group === group)!.displayOrder;
      return order(a) - order(b) || a.name.localeCompare(b.name, 'en-IN') || a.id.localeCompare(b.id);
    });
}

export function initialPeopleGroup(people: Person[]): PeopleGroup {
  return PEOPLE_GROUPS.find(group => people.some(person => person.memberships.some(item => item.group === group.id)))?.id ?? 'board';
}

/** Next/Image delegates resizing directly to Sanity's CDN, avoiding a second optimizer. */
export function portraitImageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const url = new URL(src);
  if (url.origin !== 'https://cdn.sanity.io' || !url.pathname.startsWith('/images/')) {
    throw new Error('Portraits must use the Sanity image CDN.');
  }
  const pixels = Math.max(1, Math.round(width));
  url.searchParams.set('w', String(pixels));
  url.searchParams.set('h', String(Math.round(pixels * 1.25)));
  url.searchParams.set('q', String(Math.min(90, Math.max(1, quality ?? 75))));
  url.searchParams.set('auto', 'format');
  return url.toString();
}
