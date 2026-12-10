import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePeople, peopleInGroup, initialPeopleGroup, portraitImageLoader } from '../src/lib/content/people.ts';
import { peoplePortrait } from '../src/lib/sanity/portraits.ts';

const profile = (id: string, extra: Record<string, unknown> = {}) => ({
  _id: id, _type: 'person', name: 'Test Person', publicRole: 'Test role',
  memberships: [{ group: 'team', displayOrder: 0 }], ...extra,
});

test('people directory excludes drafts, versions, other types and incomplete profiles', () => {
  const people = normalizePeople([
    profile('published'), profile('drafts.unapproved'), profile('versions.release.unapproved'),
    profile('other-type', { _type: 'page' }), profile('missing-name', { name: ' ' }),
    profile('missing-role', { publicRole: null }), null,
  ]);
  assert.deepEqual(people.map(person => person.id), ['published']);
});

test('category membership is explicit and repeated or unknown categories are ignored', () => {
  const people = normalizePeople([
    profile('member', { memberships: [{ group: 'board' }, { group: 'team' }, { group: 'board' }, { group: 'unknown' }] }),
    profile('unassigned', { memberships: [] }), profile('invalid', { memberships: [{ group: 'unknown' }] }),
  ]);
  assert.equal(people.length, 1);
  assert.deepEqual(people[0].memberships.map(item => item.group), ['board', 'team']);
  assert.equal(peopleInGroup(people, 'board').length, 1);
  assert.equal(peopleInGroup(people, 'ethics').length, 0);
});

test('each category uses its own display order and consistent name ordering', () => {
  const people = normalizePeople([
    profile('b', { name: 'Beta', memberships: [{ group: 'team', displayOrder: 2 }, { group: 'board', displayOrder: 0 }] }),
    profile('a', { name: 'Alpha', memberships: [{ group: 'team', displayOrder: 0 }, { group: 'board', displayOrder: 1 }] }),
    profile('c', { name: 'Charlie', memberships: [{ group: 'team', displayOrder: 2 }] }),
  ]);
  assert.deepEqual(peopleInGroup(people, 'team').map(person => person.id), ['a', 'b', 'c']);
  assert.deepEqual(peopleInGroup(people, 'board').map(person => person.id), ['b', 'a']);
});

test('initial selection shows a populated category and handles an empty directory', () => {
  assert.equal(initialPeopleGroup(normalizePeople([profile('member')])), 'team');
  assert.equal(initialPeopleGroup([]), 'board');
  assert.deepEqual(normalizePeople(null), []);
});

test('optional email, biography and photographs tolerate incomplete content', () => {
  const [person] = normalizePeople([profile('member', { publicEmail: 'not an email', body: [{ text: ' First paragraph ' }, null, { text: '' }] })]);
  assert.equal(person.email, '');
  assert.deepEqual(person.biography, ['First paragraph']);
  assert.equal(person.portrait, null);
});

test('Sanity portraits preserve crop and hotspot and use CDN resizing', () => {
  const image = peoplePortrait({ asset: { _ref: 'image-abc123-1600x1200-jpg' },
    crop: { top: 0, bottom: 0, left: .1, right: 0 },
    hotspot: { x: .8, y: .5, width: .2, height: .6 }, alt: 'Approved portrait',
  }, 'Test Person', { projectId: 'test123', dataset: 'production' });
  assert.ok(image);
  const url = new URL(image.src);
  assert.equal(url.origin, 'https://cdn.sanity.io');
  assert.equal(url.searchParams.get('w'), '560');
  assert.equal(url.searchParams.get('h'), '700');
  assert.equal(url.searchParams.get('auto'), 'format');
  assert.ok(url.searchParams.has('rect'));
  assert.equal(image.alt, 'Approved portrait');
  const small = new URL(portraitImageLoader({ src: image.src, width: 384 }));
  assert.equal(small.searchParams.get('w'), '384');
  assert.equal(small.searchParams.get('h'), '480');
  assert.equal(small.searchParams.get('rect'), url.searchParams.get('rect'));
});

test('missing assets and unsafe blur placeholders fall back safely', () => {
  const project = { projectId: 'test123', dataset: 'production' };
  assert.equal(peoplePortrait(null, 'Test Person', project), null);
  assert.equal(peoplePortrait({ asset: { _ref: 'invalid' } }, 'Test Person', project), null);
  const image = peoplePortrait({ asset: { _ref: 'image-abc123-400x500-png' }, lqip: 'data:image/svg+xml;base64,test' }, 'Test Person', project);
  assert.equal(image?.blurDataURL, undefined);
  assert.equal(image?.alt, 'Portrait of Test Person');
});

test('portrait loader rejects external hosts and non-image paths', () => {
  assert.throws(() => portraitImageLoader({ src: 'https://example.com/photo.jpg', width: 400 }));
  assert.throws(() => portraitImageLoader({ src: 'https://cdn.sanity.io/files/project/production/file.pdf', width: 400 }));
});
