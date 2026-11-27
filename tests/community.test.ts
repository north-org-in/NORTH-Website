import test from 'node:test';
import assert from 'node:assert/strict';
import type { CommunityInitiative } from '../src/types/content.ts';
import { filterCommunityInitiatives, formatCommunityDate, getCommunityPhotos } from '../src/lib/content/community.ts';

// Test fixtures only: these records are never imported into public content.
const records: CommunityInitiative[] = [
  {slug:'awareness',title:'Awareness activity',summary:'Community information',description:['An education session'],category:'Health awareness',status:'ongoing',startDate:'2026-11-20',location:'Test location',published:true,photos:[{src:'/images/community/test.webp',alt:'Test photograph'}]},
  {slug:'outreach',title:'Outreach activity',summary:'A past activity',description:[],category:'Outreach',status:'completed',startDate:'2025-08-01',published:true,photos:[]},
  {slug:'draft',title:'Unapproved activity',summary:'Draft',description:[],category:'Outreach',status:'upcoming',startDate:'2027-01-01',published:false,photos:[{src:'/images/community/draft.webp',alt:'Unapproved photograph'}]},
];
const empty = {query:'',year:'',category:'',status:''};

test('drafts and their photographs never appear in public results', () => {
  assert.deepEqual(filterCommunityInitiatives(records,empty).map(record => record.slug),['awareness','outreach']);
  assert.equal(getCommunityPhotos(records).length,1);
});
test('community filters combine search, year, topic and explicit status', () => {
  assert.equal(filterCommunityInitiatives(records,{query:'  TEST LOCATION  ',year:'2026',category:'Health awareness',status:'ongoing'})[0]?.slug,'awareness');
  assert.equal(filterCommunityInitiatives(records,{...empty,year:'2025',status:'ongoing'}).length,0);
  assert.equal(filterCommunityInitiatives(records,{...empty,query:'education'})[0]?.slug,'awareness');
});
test('gallery photographs retain initiative context and captions', () => {
  const photos = getCommunityPhotos(filterCommunityInitiatives(records,{...empty,status:'ongoing'}));
  assert.equal(photos[0]?.initiative,'Awareness activity');
  assert.equal(photos[0]?.alt,'Test photograph');
  assert.equal(photos[0]?.key,'awareness-0');
});
test('community dates render consistently in the Indian timezone', () => {
  assert.equal(formatCommunityDate('2026-11-20'),'20 Nov 2026');
});
