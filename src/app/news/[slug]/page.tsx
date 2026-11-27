import { notFound } from 'next/navigation';
import { PageHero,Section,Container } from '@/components/layout';
import { NewsCard } from '@/components/cards';
import { getNewsArticles } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
// Unknown slugs must return a real 404 before streaming the loading boundary.
export const dynamicParams = false;
export const generateStaticParams=()=>getNewsArticles().map(({slug})=>({slug}));
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const a=getNewsArticles().find(a=>a.slug===slug);return a?pageMetadata(a.seo?.title||a.title,a.seo?.description||a.summary,`/news/${slug}`):{}}
export default async function Article({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const a=getNewsArticles().find(a=>a.slug===slug);if(!a)notFound();const related=getNewsArticles().filter(n=>n.slug!==a.slug&&n.category===a.category).slice(0,3);return <><PageHero eyebrow={a.category} title={a.title} description={a.summary}/><article><Container><div className="article-body prose"><time dateTime={a.date}>{new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeZone:'Asia/Kolkata'}).format(new Date(a.date))}</time>{a.body.map((p,i)=><p key={i}>{p}</p>)}</div></Container></article>{related.length>0&&<Section><h2>Related updates</h2><div className="programme-grid">{related.map(n=><NewsCard key={n.slug} article={n}/>)}</div></Section>}</>}
