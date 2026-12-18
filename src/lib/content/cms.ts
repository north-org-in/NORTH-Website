import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import { isProjectSlug, normalizeProjectBody } from './research-projects.ts';
import { newsletterPdfDownload } from './newsletter-pdf.ts';
import type { CommunityInitiative, CommunityPhoto, NewsletterIssue, Programme, PublicPage, ResearchArea, SiteSettings } from '../../types/content.ts';

export const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
export const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const strings = (value: unknown) => Array.isArray(value) ? value.map(text).filter(Boolean) : [];
export function publicRecords(input: unknown, type: string) {
  return (Array.isArray(input) ? input : []).map(record).filter(row => row._type === type && text(row._id) && !/^(drafts|versions)\./.test(text(row._id)));
}
export function validDate(value: unknown): string | undefined {
  const date = text(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : undefined;
}
export function normalizePages(input: unknown, type = 'page'): PublicPage[] {
  const seen = new Set<string>();
  return publicRecords(input, type).flatMap(row => {
    const slug = text(record(row.slug).current), title = text(row.title), summary = text(row.summary);
    if (!isProjectSlug(slug) || !title || (type === 'page' && !summary) || seen.has(slug)) return [];
    seen.add(slug);
    return [{ slug, title, summary, body: normalizeProjectBody(row.body) }];
  });
}
function rowsBySlug(input:unknown,type:string) {
  const rows=new Map<string,Record<string,unknown>>();
  for(const row of publicRecords(input,type)){const slug=text(record(row.slug).current);if(!rows.has(slug))rows.set(slug,row);}
  return rows;
}
export function normalizeAreas(input: unknown): ResearchArea[] {
  const rows=rowsBySlug(input,'researchArea');
  return normalizePages(input, 'researchArea').flatMap(page => {
    const row = rows.get(page.slug)!;
    const shortTitle = text(row.shortTitle), icon = text(row.icon);
    if (!page.summary || !shortTitle || !['microscope','people','flask','scan','heart','network'].includes(icon)) return [];
    return [{ ...page, shortTitle, icon: icon as ResearchArea['icon'], objectives: strings(row.objectives), description: '', source: 'Sanity' }];
  });
}
export function normalizeProgrammes(input: unknown): Programme[] {
  const rows=rowsBySlug(input,'programme');
  return normalizePages(input, 'programme').flatMap(page => {
    const row = rows.get(page.slug)!;
    if (page.slug === 'community-initiatives' || !page.summary || !['proposed','active'].includes(text(row.status))) return [];
    return [{ ...page, status: row.status as Programme['status'], objectives: strings(row.objectives), description: '', source: 'Sanity' }];
  });
}
export function normalizeNewsletters(input: unknown, config?:{projectId:string;dataset:string}): NewsletterIssue[] {
  const rows=rowsBySlug(input,'newsletterIssue');
  return normalizePages(input, 'newsletterIssue').flatMap(page => {
    const row = rows.get(page.slug)!;
    const issueDate = validDate(row.issueDate), subject = text(row.subject), previewText = text(row.previewText);
    return issueDate && subject ? [{ ...page, summary: previewText || subject, subject, previewText, issueDate,
      pdfDownloadUrl:config?newsletterPdfDownload(row.pdf,config,page.slug):undefined,
    }] : [];
  }).sort((a, b) => b.issueDate.localeCompare(a.issueDate));
}
export function normalizeSettings(input: unknown): Partial<SiteSettings> {
  const row = publicRecords(input, 'siteSettings')[0];
  if (!row || !text(row.organisationName)) return {};
  const email = text(row.publicEmail);
  return { organisationName: text(row.organisationName),
    ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { publicEmail: email } : {}),
    ...(text(row.description) ? { description: text(row.description) } : {}),
  };
}
export function mergeContent<T extends {slug:string}>(defaults: T[], published: T[]): T[] {
  return [...new Map([...defaults, ...published].map(item => [item.slug, item])).values()];
}
export function communityPhotograph(value: unknown, config: {projectId:string;dataset:string}): CommunityPhoto | undefined {
  const image = record(value), alt = text(image.alt);
  if (!alt || !/^image-[a-zA-Z0-9]+-\d+x\d+-[a-zA-Z0-9]+$/.test(text(record(image.asset)._ref))) return;
  try {
    const src = createImageUrlBuilder(config).image(value as SanityImageSource).width(1600).fit('max').quality(80).auto('format').url();
    return {src, alt, caption: text(image.caption) || undefined};
  } catch { return; }
}
export function normalizeCommunity(input: unknown, config:{projectId:string;dataset:string}): CommunityInitiative[] {
  const rows=rowsBySlug(input,'communityInitiative');
  return normalizePages(input, 'communityInitiative').flatMap(page => {
    const row = rows.get(page.slug)!;
    const startDate = validDate(row.startDate), endDate = validDate(row.endDate);
    if (!page.summary || !startDate || !['upcoming','ongoing','completed'].includes(text(row.status))) return [];
    return [{ ...page, description: page.body.map(block=>block.children.map(span=>span.text).join('')), published: true, status: row.status as CommunityInitiative['status'], startDate,
      endDate: endDate && endDate >= startDate ? endDate : undefined,
      category: text(row.category) || 'Community health', location: text(row.location) || undefined,
      cover: communityPhotograph(row.cover, config),
      photos: (Array.isArray(row.gallery) ? row.gallery : []).flatMap(photo => communityPhotograph(photo, config) ?? []),
    }];
  }).sort((a,b)=>b.startDate.localeCompare(a.startDate));
}
