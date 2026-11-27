import { notFound } from 'next/navigation';
import { PageHero,Section,StatusIndicator } from '@/components/layout';
import { PublicationItem } from '@/components/cards';
import { getResearchProjects,getPublications,getResearchAreas } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
// Unknown slugs must return a real 404 before streaming the loading boundary.
export const dynamicParams = false;
export const generateStaticParams=()=>getResearchProjects().map(({slug})=>({slug}));
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getResearchProjects().find(p=>p.slug===slug);return p?pageMetadata(p.seo?.title||p.title,p.seo?.description||p.summary,`/research/projects/${slug}`):{}}
export default async function Project({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getResearchProjects().find(p=>p.slug===slug);if(!p)notFound();return <><PageHero eyebrow="Research projects" title={p.title} description={p.summary}><StatusIndicator>{p.status}</StatusIndicator></PageHero><Section><div className="editorial-grid"><div><p className="eyebrow">Project details</p><p>{getResearchAreas().find(a=>a.slug===p.area)?.title}</p>{p.investigator&&<p>Principal investigator: {p.investigator}</p>}{p.startDate&&<p>Start date: <time dateTime={p.startDate}>{p.startDate}</time></p>}{p.collaborators?.length? <p>Collaborators: {p.collaborators.join(', ')}</p>:null}</div><div className="prose"><h2>Scientific scope</h2><p>{p.description}</p>{getPublications().filter(x=>p.publications.includes(x.slug)).map(x=><PublicationItem key={x.slug} publication={x}/>)}</div></div></Section></>}
