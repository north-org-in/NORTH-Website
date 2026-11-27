import type { CommunityInitiative } from '../../types/content.ts';

export type CommunityFilters = {query: string; year: string; category: string; status: string};

export function filterCommunityInitiatives(records: CommunityInitiative[], filters: CommunityFilters) {
  const query = filters.query.trim().toLocaleLowerCase('en-IN');
  return records.filter(record => record.published &&
    (!filters.year || record.startDate.slice(0,4) === filters.year) &&
    (!filters.category || record.category === filters.category) &&
    (!filters.status || record.status === filters.status) &&
    (!query || [record.title, record.summary, record.category, record.location || '', ...record.description].join(' ').toLocaleLowerCase('en-IN').includes(query))
  ).toSorted((a, b) => b.startDate.localeCompare(a.startDate));
}

export function getCommunityPhotos(records: CommunityInitiative[]) {
  return records.filter(record => record.published).flatMap(record =>
    record.photos.map((photo, index) => ({...photo, key:`${record.slug}-${index}`, initiative:record.title, slug:record.slug, date:record.startDate}))
  );
}

export function formatCommunityDate(date: string) {
  return new Intl.DateTimeFormat('en-IN', {day:'numeric', month:'short', year:'numeric', timeZone:'Asia/Kolkata'}).format(new Date(date));
}
