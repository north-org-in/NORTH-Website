import { PageHero,Section } from '@/components/layout';
import { PublicationDirectory } from '@/components/directories';
import { getResearchAreas } from '@/lib/sanity/content';
import { getPublicationDirectory } from '@/lib/sanity/publications';
import { pageMetadata } from '@/lib/metadata';
export const metadata=pageMetadata('Publications','A directory for NORTH’s verified scientific publications and research outputs.','/research/publications');
export const revalidate=60;
export default async function Publications(){
  const [result,researchAreas]=await Promise.all([getPublicationDirectory(),getResearchAreas()]);
  const areas=new Map(researchAreas.records.map(area=>[area.slug,{slug:area.slug,title:area.title}]));
  for(const publication of result.records){
    if(publication.area && publication.areaTitle) areas.set(publication.area,{slug:publication.area,title:publication.areaTitle});
  }
  return <><PageHero eyebrow="Publications" title="Knowledge made accessible." description="A dedicated space for verified scientific publications, peer-reviewed articles and research findings associated with NORTH."/><Section><PublicationDirectory records={result.records} areas={[...areas.values()]} unavailable={result.status==='unavailable'}/></Section></>;
}
