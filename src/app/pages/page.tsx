import Link from 'next/link';
import { PageHero,Section,EmptyState } from '@/components/layout';
import { getPublicPages } from '@/lib/sanity/content';
import { pageMetadata } from '@/lib/metadata';
export const revalidate=60;
export const metadata=pageMetadata('Public pages','Additional information and resources published by NORTH.','/pages');
export default async function PublicPages(){
  const {status,records}=await getPublicPages();
  return <><PageHero eyebrow="Public pages" title="Information from NORTH." description="Explore additional information and resources from our organisation."/><Section>
    {status==='unavailable'?<p className="info-note" role="status">Public pages are temporarily unavailable. Please try again shortly.</p>:records.length?<div className="programme-grid">{records.map(page=><article className="programme-card" key={page.slug}><h2><Link href={`/pages/${page.slug}`}>{page.title}</Link></h2><p>{page.summary}</p><Link className="text-link" href={`/pages/${page.slug}`}>Read more</Link></article>)}</div>:<EmptyState title="More information will follow." description="Additional public pages will appear here once published."/>}
  </Section></>;
}
