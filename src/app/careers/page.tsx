import Link from 'next/link';
import { PageHero, Section, SectionHeading } from '@/components/layout';
import { getSiteSettings } from '@/lib/sanity/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Careers', 'Explore future opportunities to contribute to research, technology and community health at NORTH.', '/careers');

export default async function Careers() {
  const institution=await getSiteSettings();
  return <>
    <PageHero eyebrow="Careers" title="Bring your curiosity. Contribute with purpose." description="Discover opportunities to contribute to NORTH’s purpose through scientific enquiry, technology and better health for communities." />
    <Section>
      <SectionHeading eyebrow="Opportunities at NORTH" title="Building our future team." description="Approved vacancies, eligibility criteria and application details will be published here when available." />
      <div className="programme-card">
        <p className="eyebrow">Current openings</p>
        <h2>No vacancies currently advertised.</h2>
        <p>Please check this page for future announcements. For general careers enquiries, contact our office.</p>
        <a className="button button-primary" href={`mailto:${institution.email}?subject=Careers%20enquiry`}>Email careers enquiries</a>
        <p><a className="text-link" href={`mailto:${institution.email}`}>{institution.email}</a></p>
        <p>For vacancy enquiries, call <a className="text-link" href="tel:+918448407923">+91 84484 07923</a>.</p>
      </div>
    </Section>
    <Section className="surface">
      <SectionHeading eyebrow="Explore our purpose" title="Find where your interests connect." description="Learn about NORTH’s intended direction as the organisation develops." />
      <div className="research-grid">
        <article className="programme-card"><h3>Research & discovery</h3><p>Explore our proposed scientific priorities across clinical medicine, biomedical science and public health.</p><Link className="text-link" href="/research">Explore research</Link></article>
        <article className="programme-card"><h3>Technology & innovation</h3><p>Learn about our intended work in diagnostics, medical technologies and interdisciplinary health research.</p><Link className="text-link" href="/research/areas/diagnostics-technology">Explore technology priorities</Link></article>
        <article className="programme-card"><h3>Learning & community</h3><p>Discover proposed programmes in research training, scientific education and community health.</p><Link className="text-link" href="/programmes">Explore programmes</Link></article>
      </div>
    </Section>
  </>;
}
