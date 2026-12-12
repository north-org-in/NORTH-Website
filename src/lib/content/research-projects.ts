import type { PortableTextBlock } from '@portabletext/react';
import type { ResearchProject, ResearchProjectSummary } from '../../types/content.ts';

export const PROJECT_STATUS_LABELS = { planned: 'Planned', active: 'Active', completed: 'Completed', withdrawn: 'Withdrawn' } as const;

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function text(value: unknown) { return typeof value === 'string' ? value.trim() : ''; }

export function isProjectSlug(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(value);
}

export function safeProjectLink(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value.trim());
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : undefined;
  } catch { return undefined; }
}

/** Keep structured text; exclude arbitrary HTML, embedded objects and unsafe links. */
export function normalizeProjectBody(value: unknown): PortableTextBlock[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item, index) => {
    const block = record(item);
    if (block._type !== 'block' || !Array.isArray(block.children)) return [];
    const markDefs = (Array.isArray(block.markDefs) ? block.markDefs : []).flatMap(item => {
      const mark = record(item), href = safeProjectLink(mark.href), key = text(mark._key);
      return mark._type === 'link' && href && key ? [{ _type: 'link', _key: key, href }] : [];
    });
    const allowedMarks = new Set(['strong', 'em', 'code', 'underline', 'strike-through', ...markDefs.map(mark => mark._key)]);
    const children = block.children.flatMap((item, childIndex) => {
      const span = record(item);
      if (span._type !== 'span' || typeof span.text !== 'string') return [];
      return [{ _type: 'span' as const, _key: text(span._key) || `span-${childIndex}`, text: span.text,
        marks: (Array.isArray(span.marks) ? span.marks : []).filter((mark): mark is string => typeof mark === 'string' && allowedMarks.has(mark)),
      }];
    });
    if (!children.some(child => child.text.trim())) return [];
    const style = text(block.style);
    const result: PortableTextBlock = {
      _type: 'block', _key: text(block._key) || `block-${index}`,
      style: ['normal', 'h2', 'h3', 'h4', 'blockquote'].includes(style) ? style : style === 'h1' ? 'h2' : 'normal',
      children, markDefs,
    };
    if (block.listItem === 'bullet' || block.listItem === 'number') {
      result.listItem = block.listItem;
      result.level = typeof block.level === 'number' && Number.isFinite(block.level) ? Math.min(6, Math.max(1, Math.floor(block.level))) : 1;
    }
    return [result];
  });
}

function projectDate(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value ? value : undefined;
}

export function formatProjectDate(value: string) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(`${value}T00:00:00Z`));
}

export function normalizeResearchProjects(value: unknown): ResearchProject[] {
  if (!Array.isArray(value)) return [];
  const projects = new Map<string, ResearchProject>();
  for (const item of value) {
    const row = record(item);
    const id = text(row._id), title = text(row.title), summary = text(row.summary), slug = record(row.slug).current;
    const status = row.status;
    if (!id || /^(drafts|versions)\./.test(id) || (row._type && row._type !== 'researchProject') || !title || !summary ||
      !isProjectSlug(slug) || typeof status !== 'string' || !Object.hasOwn(PROJECT_STATUS_LABELS, status) || projects.has(slug)) continue;
    const body = normalizeProjectBody(row.body), area = record(row.area);
    projects.set(slug, {
      slug, title, summary, status: status as ResearchProject['status'],
      description: body.map(block => block.children.map(child => 'text' in child ? child.text : '').join('')).join('\n\n'),
      body, area: text(record(area.slug).current), areaTitle: text(area.title),
      investigators: [...new Set((Array.isArray(row.investigators) ? row.investigators : []).map(person => text(record(person).name)).filter(Boolean))],
      startDate: projectDate(row.startDate), endDate: projectDate(row.endDate), publications: [],
    });
  }
  return [...projects.values()];
}

/** The client-side search directory receives summaries, not full project bodies. */
export function projectSummaries(records: ResearchProject[]): ResearchProjectSummary[] {
  return records.map(({ slug, title, summary, status }) => ({ slug, title, summary, status }));
}
