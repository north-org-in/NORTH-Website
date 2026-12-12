import Link from 'next/link';
import { Container,Breadcrumbs,Section,StatusIndicator,CallToAction } from '@/components/layout';
import { ResearchAreaCard } from '@/components/cards';
import { getResearchAreas } from '@/lib/sanity/content';
import { getResearchArea } from '@/lib/sanity/public-document';
import { ProjectBody } from '@/components/project-body';
import { pageMetadata } from '@/lib/metadata';
export const dynamic='force-static';
export const dynamicParams=true;
export const revalidate=60;
export const generateStaticParams=()=>[];
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const a=await getResearchArea(slug);return a?pageMetadata(a.title,a.summary,`/research/areas/${slug}`):{};}
export default async function Area({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const [area,directory]=await Promise.all([getResearchArea(slug),getResearchAreas()]);return <><section className="page-hero"><Container><Breadcrumbs items={[{label:'Research',href:'/research'},{label:area.title}]}/><StatusIndicator/><h1>{area.title}</h1><p className="lede">{area.summary}</p></Container></section><Section><div className="editorial-grid"><p className="eyebrow">Scientific scope</p><div className="prose"><h2>A focus for future enquiry.</h2>{area.body?.length?<ProjectBody body={area.body}/>:<p>{area.description}</p>}<h3>Our intended objectives</h3><ul className="objective-list">{area.objectives.map(o=><li key={o}>{o}</li>)}</ul><aside className="info-note">This page describes proposed objectives, rather than an active research programme. Research would be subject to applicable approvals, ethical safeguards and resources.</aside><Link className="text-link" href="/research">Return to all research priorities</Link></div></div></Section><Section className="surface"><h2>Connected research priorities</h2><div className="research-grid related-grid">{directory.records.filter(a=>a.slug!==slug).slice(0,3).map(a=><ResearchAreaCard key={a.slug} area={a}/>)}</div></Section><CallToAction/></>}
