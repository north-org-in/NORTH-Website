import { VisualPageHero } from '@/components/visual-page-hero';
import Link from 'next/link';
import { AboutNavigation } from '@/components/about-navigation';
import { Section, SectionHeading } from '@/components/layout';
import { institution } from '@/content/institution';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Our Impact', 'The public-benefit outcomes NORTH intends to support through research, education and community health.', '/about/our-impact');

export default function OurImpact() {
  return <>
    <VisualPageHero eyebrow="Our Impact" title="Knowledge that can make a difference." description="Our intended impact begins with a commitment to better health, accessible knowledge and the needs of underserved communities."  image="/images/stock/patient-care.jpg" imageAlt="Two people clasping hands in a gesture of care and support." theme="Public benefit. Shared knowledge." about/>
    <AboutNavigation current="/about/our-impact" />
    <Section>
      <div className="editorial-grid"><div><p className="eyebrow">Our intended impact</p><h2>Public benefit at the centre.</h2></div>
        <div className="prose"><p>{institution.mission}</p><p>NORTH is under incorporation. The outcomes described here express our founding objectives; they are not claims of completed programmes, measured results or established services.</p></div>
      </div>
    </Section>
    <Section className="surface">
      <SectionHeading eyebrow="Where we hope to contribute" title="From scientific questions to community benefit." />
      <div className="research-grid">
        <article className="programme-card"><h3>Evidence for better care</h3><p>Support scientific understanding of disease, prevention, diagnostics and therapeutics through responsible research.</p><Link className="text-link" href="/research">Explore research priorities</Link></article>
        <article className="programme-card"><h3>Knowledge that is shared</h3><p>Encourage research education, academic exchange and the communication of verified scientific knowledge.</p><Link className="text-link" href="/programmes">Explore proposed programmes</Link></article>
        <article className="programme-card"><h3>Health within reach</h3><p>Explore preventive healthcare, awareness and outreach with attention to underserved communities.</p><Link className="text-link" href="/programmes/community-initiatives">Follow community initiatives</Link></article>
      </div>
    </Section>
    <Section><div className="editorial-grid"><h2>Documenting progress responsibly.</h2><div className="prose"><p>As approved activities develop, this page can share verified outcomes, the period covered and the evidence behind each result. NORTH does not currently publish impact totals or beneficiary statistics.</p><Link className="text-link" href="/research/publications">View the publication directory</Link></div></div></Section>
  </>;
}
