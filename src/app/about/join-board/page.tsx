import { VisualPageHero } from '@/components/visual-page-hero';
import Link from 'next/link';
import { AboutNavigation } from '@/components/about-navigation';
import { Section, SectionHeading, AccessibleAccordion } from '@/components/layout';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Join board', 'Information about enquiries concerning NORTH’s proposed governance and future board participation.', '/about/join-board');

export default function JoinBoard() {
  return <>
    <VisualPageHero eyebrow="Join board" title="Help shape a responsible foundation." description="An introduction for people interested in NORTH’s scientific purpose, public-benefit objectives and proposed institutional governance."  image="/images/stock/board-meeting.jpg" imageAlt="Professionals participating in a discussion around a conference table." theme="Integrity. Accountability. Public benefit." about/>
    <AboutNavigation current="/about/join-board" />
    <Section><div className="editorial-grid"><div><p className="eyebrow">Our formation stage</p><h2>A conversation about future participation.</h2></div><div className="prose"><p>NORTH is under incorporation. No open board vacancies or formal appointment process are currently announced on this website.</p><p>This page provides a starting point for governance enquiries. An expression of interest does not constitute an application, appointment or commitment by NORTH.</p><Link className="button button-primary" href="/contact?category=Other">Enquire about board participation</Link></div></div></Section>
    <Section className="surface"><SectionHeading eyebrow="Before you enquire" title="Understand the purpose and responsibilities." /><AccessibleAccordion items={[
      {title: 'A scientific and public-benefit purpose', body: 'NORTH’s founding objectives span medical and scientific research, evidence-based therapeutics, education and public health, with attention to underserved communities.'},
      {title: 'Integrity and accountability', body: 'The proposed governance approach includes responsible use of resources, management of conflicts of interest, confidentiality and appropriate ethical and professional safeguards.'},
      {title: 'What to include in an enquiry', body: 'When official enquiry services are available, introduce your relevant experience, areas of interest and connection to NORTH’s purpose. Do not send identity documents, confidential records or medical information through the general contact form.'},
      {title: 'Future opportunities', body: 'Any approved opportunities, eligibility requirements and appointment arrangements would need to be published separately. No selection criteria or appointment timetable are currently confirmed.'},
    ]} /></Section>
    <Section><div className="two-grid"><article className="programme-card"><h2>Meet the proposed leadership.</h2><p>Learn about the people named in NORTH’s incorporation grounds.</p><Link className="text-link" href="/about/our-peoples">Our Peoples</Link></article><article className="programme-card"><h2>Explore our governance approach.</h2><p>Read the principles guiding NORTH’s proposed institutional development.</p><Link className="text-link" href="/about/governance">Leadership & governance</Link></article></div></Section>
  </>;
}
