import { PageHero,Section } from '@/components/layout';
import { ProjectDirectory } from '@/components/directories';
import { getResearchProjectDirectory } from '@/lib/sanity/research-projects';
import { pageMetadata } from '@/lib/metadata';
export const metadata=pageMetadata('Research projects','The directory for approved NORTH research projects.','/research/projects');
export const revalidate = 60;
export default async function Projects() {
  const directory = await getResearchProjectDirectory();
  return <><PageHero eyebrow="Research projects" title="From important questions to considered studies." description="Browse published research projects, their scientific objectives and verified progress." /><Section><ProjectDirectory records={directory.records} unavailable={directory.status === 'unavailable'} /></Section></>;
}
