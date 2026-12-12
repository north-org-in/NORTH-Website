import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePublications, publicationDoi, publicationUrl } from '../src/lib/content/publications.ts';

const paper = (extra: Record<string, unknown> = {}) => ({
  _id: 'approved-paper', _type: 'publication', slug: { current: 'approved-paper' }, title: 'Published study',
  authors: ['Researcher One'], abstract: 'An approved abstract.', publishedAt: '2026-12-12T10:00:00Z',
  outputType: 'Journal article', ...extra,
});
const normalize = (records: unknown) => normalizePublications(records, 'wj4vu7kl', 'production');

test('only complete published publication documents enter the directory', () => {
  const result = normalize([paper(), paper({ _id: 'drafts.private' }), paper({ _id: 'versions.release.private' }),
    paper({ _type: 'researchProject' }), paper({ authors: [] }), paper({ abstract: ' ' }),
    paper({ title: null }), paper({ outputType: '' }), paper({ slug: { current: '../private' } }), null]);
  assert.equal(result.length, 1);
  assert.equal(result[0].year, 2026);
  assert.deepEqual(normalize(undefined), []);
});

test('dates must be real, and publication year follows the editorial date', () => {
  for (const publishedAt of [null, '', 'invalid', '2026-02-30T00:00:00Z', '2026-13-01T00:00:00Z']) {
    assert.deepEqual(normalize([paper({ publishedAt })]), []);
  }
  assert.equal(normalize([paper({ publishedAt: '2026-01-01T00:00:00+05:30' })])[0].year, 2026);
});

test('DOIs accept identifier or resolver URL, rejecting unsafe and malformed links', () => {
  for (const input of ['10.1234/example.123', 'doi: 10.1234/example.123', 'https://doi.org/10.1234/example.123', 'http://dx.doi.org/10.1234/example.123']) {
    assert.equal(publicationDoi(input), '10.1234/example.123');
  }
  for (const input of ['javascript:alert(1)', 'https://example.org/paper', '10.1/invalid', '10.1234/with space', null]) {
    assert.equal(publicationDoi(input), undefined);
  }
});

test('external links use HTTPS without embedded credentials', () => {
  for (const input of ['http://example.org', 'javascript:alert(1)', '//example.org', 'https://user:password@example.org', null]) {
    assert.equal(publicationUrl(input), undefined);
  }
  assert.equal(publicationUrl(' https://example.org/paper '), 'https://example.org/paper');
});

test('PDF links must be PDF assets in the configured Sanity dataset', () => {
  const url = 'https://cdn.sanity.io/files/wj4vu7kl/production/approved.pdf';
  assert.equal(normalize([paper({ pdf: { url, mimeType: 'application/pdf' } })])[0].approvedPdfUrl, url);
  for (const pdf of [null, { url: url.replace('production', 'private'), mimeType: 'application/pdf' },
    { url: url.replace('wj4vu7kl', 'other'), mimeType: 'application/pdf' },
    { url: url.replace('.pdf', '.html'), mimeType: 'text/html' },
    { url: 'https://example.org/approved.pdf', mimeType: 'application/pdf' }]) {
    assert.equal(normalize([paper({ pdf })])[0].approvedPdfUrl, undefined);
  }
});

test('optional metadata and correction notices survive without requiring a journal or PDF', () => {
  const [result] = normalize([paper({ authors: [' Researcher One ', null, 'Researcher One', 'Researcher Two'],
    area: { title: 'Cardiology', slug: { current: 'cardiology' } }, licence: 'CC BY 4.0',
    notice: 'Correction: updated author affiliation.', sourceSubmissionId: 'private-workflow-id' })]);
  assert.deepEqual(result.authors, ['Researcher One', 'Researcher Two']);
  assert.equal(result.area, 'cardiology');
  assert.equal(result.areaTitle, 'Cardiology');
  assert.equal(result.licence, 'CC BY 4.0');
  assert.match(result.notice!, /Correction/);
  assert.equal(result.journal, '');
  assert.equal('sourceSubmissionId' in result, false);
});

test('duplicate slugs cannot create duplicate cards, and invalid optional DOI does not hide the paper', () => {
  const result = normalize([paper({ doi: 'not-a-doi' }), paper({ _id: 'duplicate' })]);
  assert.equal(result.length, 1);
  assert.equal(result[0].doi, undefined);
});

test('related project links retain published titles and omit missing or unsafe references', () => {
  const [result]=normalize([paper({projects:[null,{slug:{current:'../private'},title:'Unsafe'},{slug:{current:'approved-project'},title:'Approved project'}]})]);
  assert.deepEqual(result.projects,[{slug:'approved-project',title:'Approved project'}]);
});
