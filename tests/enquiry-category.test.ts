import test from 'node:test';
import assert from 'node:assert/strict';
import { getEnquiryCategory } from '../src/lib/validation/enquiry-category.ts';

test('collaboration links preselect a supported enquiry category', () => {
  assert.equal(getEnquiryCategory('Research Collaboration'), 'Research Collaboration');
  assert.equal(getEnquiryCategory('Academic Collaboration'), 'Academic Collaboration');
});

test('missing, unsupported and repeated categories fall back safely', () => {
  for (const value of [undefined, '', 'unknown', ['Research Collaboration', 'Other']]) {
    assert.equal(getEnquiryCategory(value), 'General Enquiry');
  }
});
