import type { MetadataRoute } from 'next';
import { getResearchAreas, getProgrammes, getNewsArticles } from '@/lib/content';
import { getResearchProjectDirectory } from '@/lib/sanity/research-projects';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (!base) return [];
  const { records } = await getResearchProjectDirectory();
  const routes = ['', '/about', '/about/our-impact', '/about/our-focus-area', '/about/our-peoples', '/about/join-board', '/about/governance', '/research', '/research/projects', '/research/publications', '/programmes', '/programmes/community-initiatives', '/collaborations', '/news', '/careers', '/contact', '/privacy', '/legal',
    ...getResearchAreas().map(area => `/research/areas/${area.slug}`),
    ...getProgrammes().map(programme => `/programmes/${programme.slug}`),
    ...records.map(project => `/research/projects/${project.slug}`),
    ...getNewsArticles().map(article => `/news/${article.slug}`),
  ];
  return routes.map(path => ({ url: `${base.replace(/\/$/, '')}${path}`, changeFrequency: 'monthly', priority: path === '' ? 1 : 0.7 }));
}
