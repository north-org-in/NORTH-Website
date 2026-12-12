import { VisualPageHero } from '@/components/visual-page-hero';
import { AboutNavigation } from '@/components/about-navigation';
import { ResearchAreaCard, Principles } from '@/components/cards';
import { Section, SectionHeading, CallToAction } from '@/components/layout';
import { getResearchAreas } from '@/lib/sanity/content';
import { ContentAvailability } from '@/components/content-availability';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Our Focus Area', 'Explore NORTH’s proposed priorities in clinical, biomedical, public-health and interdisciplinary research.', '/about/our-focus-area');

export const revalidate=60;
export default async function OurFocusArea() {
  const {records:areas,status}=await getResearchAreas();
  return <>
    <VisualPageHero eyebrow="Our Focus Area" title="Connected priorities. A shared purpose." description="Our proposed scientific scope brings medical research, therapeutics and public health together to address questions that matter to society."  image="/images/stock/laboratory-pipette.jpg" imageAlt="A scientist wearing green gloves using a pipette in a laboratory." theme="Connected science. Better questions." about/>
    <AboutNavigation current="/about/our-focus-area" />
    <Section><SectionHeading eyebrow="Our scientific direction" title="Our areas of enquiry." description="These priorities describe NORTH’s intended direction. They do not represent active departments, facilities or studies." /><ContentAvailability status={status}/><div className="research-grid">{areas.map(area => <ResearchAreaCard key={area.slug} area={area} />)}</div></Section>
    <Section className="surface"><SectionHeading eyebrow="Across every priority" title="Scientific responsibility guides the work." description="Future research will depend on qualified professionals, resources, ethical review and the applicable approvals." /><Principles /></Section>
    <CallToAction />
  </>;
}
