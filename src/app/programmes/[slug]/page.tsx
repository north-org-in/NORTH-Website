import { notFound } from 'next/navigation';
import Link from 'next/link';
import { PageHero,Section,StatusIndicator } from '@/components/layout';
import { getProgrammes } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
// Unknown slugs must return a real 404 before streaming the loading boundary.
export const dynamicParams = false;
export const generateStaticParams=()=>getProgrammes().map(({slug})=>({slug}));
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getProgrammes().find(p=>p.slug===slug);return p?pageMetadata(p.title,p.summary,`/programmes/${slug}`):{}}
export default async function Programme({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=getProgrammes().find(p=>p.slug===slug);if(!p)notFound();return <><PageHero eyebrow="Programmes & initiatives" title={p.title} description={p.summary}><StatusIndicator>{p.status==='proposed'?'Proposed initiative':'Active programme'}</StatusIndicator></PageHero><Section><div className="editorial-grid"><p className="eyebrow">Programme objectives</p><div className="prose"><h2>Purpose and direction.</h2><p>{p.description}</p><ul className="objective-list">{p.objectives.map(o=><li key={o}>{o}</li>)}</ul><aside className="info-note">This initiative is proposed. There are no open registrations or applications. Launch information will be published once institutionally approved.</aside>{slug === 'community-health' && <p><Link href="/programmes/community-initiatives" className="text-link">Community initiatives, updates & photographs</Link></p>}<Link href="/programmes" className="text-link">View all proposed initiatives</Link></div></div></Section></>}
