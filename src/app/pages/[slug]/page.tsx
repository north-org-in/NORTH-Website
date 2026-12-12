import Link from 'next/link';
import { PageHero,Section } from '@/components/layout';
import { ProjectBody } from '@/components/project-body';
import { getPublicPage } from '@/lib/sanity/public-document';
import { pageMetadata } from '@/lib/metadata';
export const dynamic='force-static';
export const dynamicParams=true;
export const revalidate=60;
export const generateStaticParams=()=>[];
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const page=await getPublicPage(slug);return pageMetadata(page.title,page.summary,`/pages/${slug}`);}
export default async function PublicPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;const page=await getPublicPage(slug);
  return <><PageHero eyebrow="Public pages" title={page.title} description={page.summary}/><Section><div className="prose legal-prose"><ProjectBody body={page.body}/><Link className="text-link" href="/pages">All public pages</Link></div></Section></>;
}
