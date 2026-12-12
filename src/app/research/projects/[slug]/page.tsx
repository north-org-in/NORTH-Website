import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero, Section, StatusIndicator } from '@/components/layout';
import { PublicationItem } from '@/components/cards';
import { ProjectBody } from '@/components/project-body';
import { getResearchAreas } from '@/lib/sanity/content';
import { getPublicationDirectory } from '@/lib/sanity/publications';
import { getResearchProject } from '@/lib/sanity/research-projects';
import { formatProjectDate, PROJECT_STATUS_LABELS } from '@/lib/content/research-projects';
import { pageMetadata } from '@/lib/metadata';

// Generate published slugs on demand, including projects added after deployment.
export const dynamic = 'force-static';
export const dynamicParams = true;
export const revalidate = 60;
export const generateStaticParams = () => [];

async function publishedProject(slug: string) {
  const result = await getResearchProject(slug);
  if (result.status === 'unavailable') throw new Error('Research project information is temporarily unavailable.');
  if (!result.project) notFound();
  return result.project;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await publishedProject(slug);
  return pageMetadata(project.seo?.title || project.title, project.seo?.description || project.summary, `/research/projects/${slug}`);
}

export default async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await publishedProject(slug);
  const [areas,publications]=await Promise.all([getResearchAreas(),getPublicationDirectory()]);
  const areaTitle = project.areaTitle || areas.records.find(area => area.slug === project.area)?.title;
  return <>
    <PageHero eyebrow="Research projects" title={project.title} description={project.summary}><StatusIndicator>{PROJECT_STATUS_LABELS[project.status]}</StatusIndicator></PageHero>
    <Section><div className="editorial-grid">
      <div><p className="eyebrow">Project details</p>
        {areaTitle && <p>{areaTitle}</p>}
        {project.investigators?.length ? <><h2>Investigators</h2><ul>{project.investigators.map(name => <li key={name}>{name}</li>)}</ul></> : null}
        {project.investigator && <p>Principal investigator: {project.investigator}</p>}
        {project.startDate && <p>Start date: <time dateTime={project.startDate}>{formatProjectDate(project.startDate)}</time></p>}
        {project.endDate && <p>End date: <time dateTime={project.endDate}>{formatProjectDate(project.endDate)}</time></p>}
        {project.collaborators?.length ? <p>Collaborators: {project.collaborators.join(', ')}</p> : null}
        <Link className="text-link" href="/research/projects">All research projects</Link>
      </div>
      <div className="prose"><h2>Project information</h2>
        {project.body?.length ? <ProjectBody body={project.body} /> : project.description ? <p>{project.description}</p> : <p>Further project information will be shared here when available.</p>}
        {publications.records.filter(publication => project.publications.includes(publication.slug) || publication.projects?.some(project=>project.slug===slug)).map(publication => <PublicationItem key={publication.slug} publication={publication} />)}
      </div>
    </div></Section>
  </>;
}
