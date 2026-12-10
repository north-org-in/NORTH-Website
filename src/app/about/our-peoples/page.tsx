import { VisualPageHero } from '@/components/visual-page-hero';
import Link from 'next/link';
import { AboutNavigation } from '@/components/about-navigation';
import { PeopleDirectory } from '@/components/people-directory';
import { Section, SectionHeading } from '@/components/layout';
import { pageMetadata } from '@/lib/metadata';
import { getPeopleDirectory } from '@/lib/sanity/people';

export const metadata = pageMetadata('Our Peoples', 'Meet NORTH’s Governing Board, Expert Advisory Committee, Institutional Ethics Committee and team.', '/about/our-peoples');
export const revalidate = 60;

export default async function OurPeoples() {
  const directory = await getPeopleDirectory();
  return <>
    <VisualPageHero eyebrow="Our Peoples" title="People behind the purpose." description="Meet the people bringing research and technology together in support of NORTH’s scientific purpose and commitment to public benefit." image="/images/stock/board-meeting.jpg" imageAlt="A group of professionals sharing ideas around a meeting table." theme="Different perspectives. Shared purpose." about/>
    <AboutNavigation current="/about/our-peoples" />
    <Section id="people"><SectionHeading eyebrow="Our people" title="Building NORTH’s foundation." description="Meet the people contributing to NORTH’s governance, scientific direction, ethical responsibilities and day-to-day work." /><PeopleDirectory {...directory} /></Section>
    <Section className="surface"><div className="editorial-grid"><h2>Responsible stewardship.</h2><div className="prose"><p>Institutional leadership carries responsibility for the organisation’s scientific purpose, ethical safeguards and use of resources. The founding approach places public benefit and accountability at the centre of NORTH’s development.</p><Link className="text-link" href="/about/governance">Read our governance principles</Link></div></div></Section>
    <Section><div className="intro-grid"><div><p className="eyebrow">Shared purpose</p><h2>Contribute to the conversation.</h2></div><div className="prose"><p>For enquiries about future participation in NORTH’s proposed governance, visit Join board. Research and academic enquiries can be directed through our contact page as enquiry services become available.</p><Link className="button button-primary" href="/about/join-board">Join board</Link></div></div></Section>
  </>;
}
