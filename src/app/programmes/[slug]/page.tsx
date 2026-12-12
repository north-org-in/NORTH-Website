import Link from 'next/link';
import { PageHero,Section,StatusIndicator } from '@/components/layout';
import { getProgramme } from '@/lib/sanity/public-document';
import { ProjectBody } from '@/components/project-body';
import { pageMetadata } from '@/lib/metadata';
export const dynamic='force-static';
export const dynamicParams=true;
export const revalidate=60;
export const generateStaticParams=()=>[];
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=await getProgramme(slug);return p?pageMetadata(p.title,p.summary,`/programmes/${slug}`):{}}
export default async function Programme({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=await getProgramme(slug);return <><PageHero eyebrow="Programmes & initiatives" title={p.title} description={p.summary}><StatusIndicator>{p.status==='proposed'?'Proposed initiative':'Active programme'}</StatusIndicator></PageHero><Section><div className="editorial-grid"><p className="eyebrow">Programme objectives</p><div className="prose"><h2>Purpose and direction.</h2>{p.body?.length?<ProjectBody body={p.body}/>:<p>{p.description}</p>}<ul className="objective-list">{p.objectives.map(o=><li key={o}>{o}</li>)}</ul>{p.status==='proposed'&&<aside className="info-note">This initiative is proposed. There are no open registrations or applications. Launch information will be published once institutionally approved.</aside>}{slug === 'community-health' && <p><Link href="/programmes/community-initiatives" className="text-link">Community initiatives, updates & photographs</Link></p>}<Link href="/programmes" className="text-link">View all programmes</Link></div></div></Section></>}
