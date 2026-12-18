import Link from 'next/link';
import { PageHero,Section,EmptyState } from '@/components/layout';
import { getNewsletterIssues } from '@/lib/sanity/content';
import { pageMetadata } from '@/lib/metadata';
import { formatCommunityDate } from '@/lib/content/community';

export const revalidate=60;
export const metadata=pageMetadata('Newsletter editions','Read published editions of NORTH Journal: research, perspectives and community stories.','/newsletters');
export default async function Newsletters(){
  const {status,records}=await getNewsletterIssues();
  return <><PageHero eyebrow="NORTH Journal" title="Research. Perspectives. Shared knowledge." description="Explore published newsletter editions from NORTH."/><Section>
    {status==='unavailable'?<p className="info-note" role="status">Newsletter editions are temporarily unavailable. Please try again shortly.</p>:records.length?<div className="programme-grid">{records.map(issue=><article className="programme-card" key={issue.slug}>
      <p className="eyebrow"><time dateTime={issue.issueDate}>{formatCommunityDate(issue.issueDate)}</time></p>
      <h2><Link href={`/newsletters/${issue.slug}`}>{issue.title}</Link></h2><p>{issue.summary}</p>
      {issue.pdfDownloadUrl?<a className="text-link" href={issue.pdfDownloadUrl} download>Download PDF</a>:<p className="muted">PDF not yet available.</p>}
    </article>)}</div>:<EmptyState title="Our next edition starts here." description="Approved newsletter editions will be shared here when published."/>}
  </Section></>;
}
