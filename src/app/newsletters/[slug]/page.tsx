import Link from 'next/link';
import { PageHero,Section } from '@/components/layout';
import { ProjectBody } from '@/components/project-body';
import { getNewsletterIssue } from '@/lib/sanity/public-document';
import { formatCommunityDate } from '@/lib/content/community';
import { pageMetadata } from '@/lib/metadata';
export const dynamic='force-static';
export const dynamicParams=true;
export const revalidate=60;
export const generateStaticParams=()=>[];
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const issue=await getNewsletterIssue(slug);return pageMetadata(issue.title,issue.summary,`/newsletters/${slug}`);}
export default async function Newsletter({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;const issue=await getNewsletterIssue(slug);
  return <><PageHero eyebrow="NORTH Journal" title={issue.title} description={issue.summary}/><Section><div className="prose legal-prose">
    <p><time dateTime={issue.issueDate}>{formatCommunityDate(issue.issueDate)}</time></p>
    {issue.pdfDownloadUrl&&<p><a className="button button-primary" href={issue.pdfDownloadUrl} download>Download PDF</a></p>}
    {issue.subject!==issue.summary&&<h2>{issue.subject}</h2>}
    <ProjectBody body={issue.body}/><Link className="text-link" href="/newsletters">All newsletter editions</Link>
  </div></Section></>;
}
