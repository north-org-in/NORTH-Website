import Link from 'next/link';
import { HeartHandshake, ShieldCheck, BookOpen } from 'lucide-react';
import { Breadcrumbs, Container, Section } from '@/components/layout';
import { CommunityDirectory } from '@/components/community-directory';
import { getCommunityStories } from '@/lib/sanity/content';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata('Community initiatives', 'Community activities, ongoing initiatives, photographs and updates from NORTH.', '/programmes/community-initiatives');

export const revalidate=60;
export default async function CommunityInitiativesPage() {
  const {status,records}=await getCommunityStories();
  return <>
    <section className="page-hero community-hero"><Container>
      <Breadcrumbs items={[{label:'Programmes',href:'/programmes'},{label:'Community initiatives'}]}/>
      <div className="community-hero-grid"><div><p className="eyebrow">Community initiatives</p><h1>Better health.<br/>Closer to communities.</h1><p className="lede">A space for NORTH’s community activities, ongoing initiatives and the stories behind them.</p><div className="actions"><a className="button button-primary" href="#ongoing-initiatives">Ongoing initiatives</a><a className="button button-outline" href="#community-gallery">Explore the gallery</a></div></div><aside className="community-purpose"><HeartHandshake size={38} strokeWidth={1.3} aria-hidden="true"/><h2>Public benefit.<br/>A shared purpose.</h2><p>NORTH’s founding objectives include community health research, preventive health awareness and outreach, with particular attention to underserved communities.</p><Link className="text-link" href="/programmes/community-health">Our community health objectives</Link></aside></div>
    </Container></section>
    {status==='unavailable'?<Section><p className="info-note" role="status">Community initiatives are temporarily unavailable. Please try again shortly.</p></Section>:<CommunityDirectory records={records}/>}
    <Section><div className="community-principles"><div><ShieldCheck size={24} strokeWidth={1.4} aria-hidden="true"/><h2>Responsible community work.</h2><p>Activity details will be shared as initiatives are confirmed, with appropriate professional and institutional safeguards.</p></div><div><BookOpen size={24} strokeWidth={1.4} aria-hidden="true"/><h2>Stories with context.</h2><p>Dates, locations, activity updates and photo captions will help document each initiative and distinguish ongoing work from completed activities.</p></div></div></Section>
  </>;
}
