import { NewsletterJournal } from '@/components/newsletter-journal';
import { ProgrammeStack } from '@/components/programme-stack';
import styles from './home-research.module.css';
import Link from 'next/link';
import { Microscope,ShieldCheck,BookOpen,Users } from 'lucide-react';
import { Container,Section,SectionHeading } from '@/components/layout';
import { ResearchAreaCard,NewsCard } from '@/components/cards';
import { getNewsArticles } from '@/lib/content';
import { getResearchAreas,getProgrammes,getSiteSettings,getNewsletterIssues } from '@/lib/sanity/content';
import { homeResearchCards } from '@/content/home-research';
import { HomeHero } from '@/components/home-hero';
export const revalidate=60;
export default async function Home(){const news=getNewsArticles();const [areas,programmes,institution,issues]=await Promise.all([getResearchAreas(),getProgrammes(),getSiteSettings(),getNewsletterIssues()]);return <>
 <HomeHero/>
 <div className="purpose-strip"><Container><span>A foundation for better health</span><div><Microscope size={19}/>Scientific enquiry</div><div><ShieldCheck size={19}/>Evidence-led thinking</div><div><Users size={19}/>Public benefit</div><div><BookOpen size={19}/>Shared knowledge</div></Container></div>
 <Section className="intro-section"><div className="intro-grid"><div><p className="eyebrow">Introducing NORTH</p><h2>Research with purpose.<br/>Science for better health.</h2></div><div><p className="intro-lead">Meaningful progress begins with a better understanding of human health.</p><p>{institution.fullName} is a not-for-profit organisation in India. Our founding objectives bring together medical research, evidence-based therapeutics, scientific education and public health.</p><p>We aim to connect rigorous scientific enquiry with accessible and affordable healthcare, particularly for underserved communities.</p><Link href="/about" className="text-link">Get to know NORTH</Link></div></div></Section>
 <Section className="surface"><SectionHeading eyebrow="Our scientific direction" title="Questions that matter. Research that connects." description="Interconnected priorities guide NORTH’s intended contribution to medical and health sciences."><Link href="/research" className="button button-outline">All research priorities</Link></SectionHeading><div className={`research-grid ${styles.rail}`} role="region" aria-label="Research priorities" tabIndex={0}>{areas.records.map(a=><ResearchAreaCard key={a.slug} area={a} featuredContent={homeResearchCards[a.slug] ? {...homeResearchCards[a.slug],summary:a.source==='Sanity'?a.summary:homeResearchCards[a.slug].summary} : undefined}/>)}</div><p className={styles.scrollHint}>Swipe to explore research areas</p></Section>
 <Section className="vision-section"><div className="vision-layout"><div><p className="eyebrow">The future we work towards</p><h2>Better science.<br/>More accessible care.<br/><span>Healthier communities.</span></h2></div><div className="vision-copy"><span className="large-n" aria-hidden="true">N</span><p>{institution.vision}</p><Link href="/about#vision" className="text-link">Our vision and values</Link></div></div></Section>
 <Section><SectionHeading eyebrow="From purpose to possibility" title="Building pathways to better health." description="Our proposed initiatives connect research, learning and community needs."><Link href="/programmes" className="text-link">Explore programmes & initiatives</Link></SectionHeading><ProgrammeStack programmes={programmes.records.slice(0,3)}/></Section>
 <Section className="governance-section"><div className="governance-panel"><span className="icon-box"><ShieldCheck size={32} strokeWidth={1.3}/></span><div><p className="eyebrow">Responsible by design</p><h2>A foundation of integrity.</h2><p>NORTH’s development is guided by scientific responsibility, public benefit and a not-for-profit purpose. Research activities will depend on applicable approvals and ethical safeguards.</p></div><Link href="/about/governance" className="button button-outline">Leadership & governance</Link></div></Section>
 {news.length>0&&<Section><SectionHeading eyebrow="From NORTH" title="News & insights"/><div className="programme-grid">{news.slice(0,3).map(a=><NewsCard key={a.slug} article={a}/>)}</div></Section>}
 <NewsletterJournal email={institution.email} issues={issues.records.slice(0,3)} unavailable={issues.status==='unavailable'}/>
 </>}
