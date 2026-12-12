import type { Publication } from '../../types/content.ts';

const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const object = (value: unknown): Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

export function publicationUrl(value: unknown): string | undefined {
  try {
    const url = new URL(text(value));
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch { /* Invalid optional links are omitted from the public record. */ }
}

export function publicationDoi(value: unknown): string | undefined {
  const doi = text(value).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, '');
  return /^10\.\d{4,9}\/[^\s<>]+$/i.test(doi) ? doi : undefined;
}

export function normalizePublications(input: unknown, projectId: string, dataset: string): Publication[] {
  if (!Array.isArray(input)) return [];
  const records: Publication[] = [];
  const seen = new Set<string>();
  for (const value of input) {
    const record = object(value);
    const id = text(record._id);
    const slug = text(object(record.slug).current);
    const title = text(record.title);
    const abstract = text(record.abstract);
    const type = text(record.outputType);
    const authors = Array.isArray(record.authors) ? [...new Set(record.authors.map(text).filter(Boolean))] : [];
    const publishedAt = text(record.publishedAt);
    const date = new Date(publishedAt);
    if (record._type !== 'publication' || !id || /^(drafts|versions)\./.test(id) ||
      !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(slug) || seen.has(slug) ||
      !title || !abstract || !type || !authors.length || !/^\d{4}-\d{2}-\d{2}T/.test(publishedAt) ||
      !Number.isFinite(date.getTime()) || new Date(`${publishedAt.slice(0, 10)}T00:00:00Z`).toISOString().slice(0, 10) !== publishedAt.slice(0, 10)) continue;

    const area = object(record.area);
    const pdf = object(record.pdf);
    const pdfUrl = publicationUrl(pdf.url);
    const approvedPdfUrl = pdfUrl && pdfUrl.startsWith(`https://cdn.sanity.io/files/${projectId}/${dataset}/`) &&
      new URL(pdfUrl).pathname.endsWith('.pdf') && pdf.mimeType === 'application/pdf' ? pdfUrl : undefined;
    records.push({
      slug, title, abstract, authors, type, journal: text(record.journal), year: Number(publishedAt.slice(0, 4)),
      area: text(object(area.slug).current), areaTitle: text(area.title) || undefined,
      projects: Array.isArray(record.projects) ? record.projects.flatMap(project=>{
        const slug=text(object(object(project).slug).current),title=text(object(project).title);
        return /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(slug)&&title ? [{slug,title}] : [];
      }) : [],
      doi: publicationDoi(record.doi), url: publicationUrl(record.externalUrl), approvedPdfUrl,
      licence: text(record.licence) || undefined, notice: text(record.notice) || undefined,
    });
    seen.add(slug);
  }
  return records;
}
