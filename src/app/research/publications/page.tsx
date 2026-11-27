import { PageHero,Section } from '@/components/layout';
import { PublicationDirectory } from '@/components/directories';
import { getPublications,getResearchAreas } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
export const metadata=pageMetadata('Publications','A directory for NORTH’s verified scientific publications and research outputs.','/research/publications');
export default function Publications(){return <><PageHero eyebrow="Publications" title="Knowledge made accessible." description="A dedicated space for verified scientific publications, peer-reviewed articles and research findings associated with NORTH."/><Section><PublicationDirectory records={getPublications()} areas={getResearchAreas()}/></Section></>}
