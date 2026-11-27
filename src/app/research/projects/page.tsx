import { PageHero,Section } from '@/components/layout';
import { ProjectDirectory } from '@/components/directories';
import { getResearchProjects } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
export const metadata=pageMetadata('Research projects','The directory for approved NORTH research projects.','/research/projects');
export default function Projects(){return <><PageHero eyebrow="Research projects" title="From important questions to considered studies." description="This directory will bring together approved research projects, their scientific objectives and verified progress."/><Section><ProjectDirectory records={getResearchProjects()}/></Section></>}
