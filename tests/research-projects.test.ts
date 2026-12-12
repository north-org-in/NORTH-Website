import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeResearchProjects, normalizeProjectBody, projectSummaries, safeProjectLink, isProjectSlug, formatProjectDate } from '../src/lib/content/research-projects.ts';

const project = (id: string, extra: Record<string, unknown> = {}) => ({
  _id: id, _type: 'researchProject', title: 'Approved research record', summary: 'Public summary',
  slug: { current: 'research-record' }, status: 'completed', ...extra,
});
const block = (extra: Record<string, unknown> = {}) => ({
  _type: 'block', children: [{ _type: 'span', text: 'Public text', marks: [] }], ...extra,
});

test('only complete published research projects enter the public directory', () => {
  const result = normalizeResearchProjects([
    project('published'), project('drafts.unapproved'), project('versions.release.unapproved'),
    project('other', { _type: 'publication' }), project('no-title', { title: ' ' }),
    project('no-summary', { summary: null }), project('bad-status', { status: 'under_review' }), null,
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].title, 'Approved research record');
  assert.deepEqual(normalizeResearchProjects(null), []);
});

test('unsafe or missing slugs are excluded while safe CMS slugs work', () => {
  for (const slug of ['../private', 'contains/slash', 'with?query', '%2fsecret', '', undefined]) {
    assert.equal(isProjectSlug(slug), false);
    assert.equal(normalizeResearchProjects([project('unsafe', { slug: { current: slug } })]).length, 0);
  }
  assert.equal(isProjectSlug('rare-case-of-pulseless-ventricular'), true);
});

test('CMS statuses are preserved, including a published withdrawal', () => {
  for (const status of ['planned', 'active', 'completed', 'withdrawn']) {
    assert.equal(normalizeResearchProjects([project(status, { status })])[0].status, status);
  }
});

test('public references and dates are optional and do not invent a principal investigator', () => {
  const [result] = normalizeResearchProjects([project('reference', {
    area: { title: 'Cardiology', slug: { current: 'cardiology' } },
    investigators: [null, { name: 'Dr Example' }, { name: 'Dr Example' }, { name: '  ' }],
    startDate: '2023-02-30', endDate: '2024-02-29',
  })]);
  assert.deepEqual(result.investigators, ['Dr Example']);
  assert.equal(result.investigator, undefined);
  assert.equal(result.areaTitle, 'Cardiology');
  assert.equal(result.startDate, undefined);
  assert.equal(result.endDate, '2024-02-29');
  assert.equal(formatProjectDate('2023-06-13'), '13 Jun 2023');
});

test('Portable Text preserves formatting and the approved external journal link', () => {
  const body = normalizeProjectBody([block({
    children: [{ _type: 'span', text: 'Read journal issue', marks: ['strong', 'journal'] }],
    markDefs: [{ _type: 'link', _key: 'journal', href: 'https://example.org/journal/issue/76' }],
  })]);
  assert.equal(body[0].children[0].text, 'Read journal issue');
  assert.deepEqual(body[0].children[0].marks, ['strong', 'journal']);
  assert.equal(body[0].markDefs?.[0].href, 'https://example.org/journal/issue/76');
});

test('unsafe annotations and embedded objects are dropped without losing the text', () => {
  const body = normalizeProjectBody([
    { _type: 'html', html: '<script>unsafe</script>' },
    block({ style: 'h1', listItem: 'bullet', level: 100,
      children: [{ _type: 'span', text: 'Keep this text', marks: ['unsafe', 'unknown'] }],
      markDefs: [{ _type: 'link', _key: 'unsafe', href: 'javascript:alert(1)' }],
    }),
  ]);
  assert.equal(body.length, 1);
  assert.equal(body[0].style, 'h2');
  assert.equal(body[0].level, 6);
  assert.deepEqual(body[0].markDefs, []);
  assert.deepEqual(body[0].children[0].marks, []);
  assert.equal(body[0].children[0].text, 'Keep this text');
});

test('project links only accept HTTP(S) without embedded credentials', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,test', '//example.org', 'https://user:password@example.org', null]) {
    assert.equal(safeProjectLink(value), undefined);
  }
  assert.equal(safeProjectLink(' https://example.org/path '), 'https://example.org/path');
});

test('listing payloads omit full bodies and duplicate slugs cannot create conflicting cards', () => {
  const records = normalizeResearchProjects([project('first', { body: [block()] }), project('duplicate')]);
  assert.equal(records.length, 1);
  const [summary] = projectSummaries(records);
  assert.deepEqual(Object.keys(summary).sort(), ['slug', 'status', 'summary', 'title']);
  assert.equal('body' in summary, false);
  assert.equal(records[0].description, 'Public text');
});
