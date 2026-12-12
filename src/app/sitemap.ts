import type { MetadataRoute } from 'next';
import { getNewsArticles } from '@/lib/content';
import { getResearchAreas, getProgrammes, getNewsletterIssues, getPublicPages } from '@/lib/sanity/content';
import { getResearchProjectDirectory } from '@/lib/sanity/research-projects';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (!base) return [];
  const [projects,areas,programmes,newsletters,pages]=await Promise.all([getResearchProjectDirectory(),getResearchAreas(),getProgrammes(),getNewsletterIssues(),getPublicPages()]);
  // Preserve the last successful sitemap during a provider outage rather than removing published URLs.
  if([projects,areas,programmes,newsletters,pages].some(result=>result.status==='unavailable'))throw new Error('Published sitemap content is temporarily unavailable.');
  const routes = ['', '/about', '/about/our-impact', '/about/our-focus-area', '/about/our-peoples', '/about/join-board', '/about/governance', '/research', '/research/projects', '/research/publications', '/programmes', '/programmes/community-initiatives', '/collaborations', '/news', '/careers', '/contact', '/privacy', '/legal',
    '/newsletters', '/pages',
    ...areas.records.map(area => `/research/areas/${area.slug}`),
    ...programmes.records.map(programme => `/programmes/${programme.slug}`),
    ...newsletters.records.map(issue=>`/newsletters/${issue.slug}`),
    ...pages.records.map(page=>`/pages/${page.slug}`),
    ...projects.records.map(project => `/research/projects/${project.slug}`),
    ...getNewsArticles().map(article => `/news/${article.slug}`),
  ];
  return routes.map(path => ({ url: `${base.replace(/\/$/, '')}${path}`, changeFrequency: 'monthly', priority: path === '' ? 1 : 0.7 }));
}
