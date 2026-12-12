import Link from 'next/link';
import Image from 'next/image';
import { Microscope,Users,FlaskConical,ScanLine,HeartPulse,Network,BookOpen,ShieldCheck } from 'lucide-react';
import type { ResearchArea, Programme, LeadershipProfile, ResearchProjectSummary, Publication,NewsArticle } from '@/types/content';
import { PROJECT_STATUS_LABELS } from '@/lib/content/research-projects';
import { StatusIndicator } from './layout';
import publicationStyles from './publication.module.css';
const icons={microscope:Microscope,people:Users,flask:FlaskConical,scan:ScanLine,heart:HeartPulse,network:Network};
export function ResearchAreaCard({area,featuredContent}:{area:ResearchArea;featuredContent?:{image:{src:string;alt:string};summary:string}}){
 const Icon=icons[area.icon];
 return <Link href={`/research/areas/${area.slug}`} className="research-card">
  <span className="icon-box"><Icon size={25} strokeWidth={1.5}/></span>
  <h3>{area.shortTitle}</h3>
  {featuredContent&&<span className="research-card-image"><Image src={featuredContent.image.src} alt={featuredContent.image.alt} fill sizes="(max-width: 700px) 85vw, (max-width: 1024px) 45vw, 1px"/></span>}
  <p>{featuredContent?<><span className="research-standard-summary">{area.summary}</span><span className="research-expanded-summary">{featuredContent.summary}</span></>:area.summary}</p>
  <span className="card-link">Explore priority</span>
 </Link>;
}
export function ProgrammeCard({programme}:{programme:Programme}){return <article className="programme-card"><StatusIndicator>{programme.status==='proposed'?'Proposed initiative':'Active programme'}</StatusIndicator><h3><Link href={`/programmes/${programme.slug}`}>{programme.title}</Link></h3><p>{programme.summary}</p><Link className="text-link" href={`/programmes/${programme.slug}`}>Read programme objectives</Link></article>}
export function LeadershipCard({profile,sourceNote='Named in NORTH’s incorporation grounds.'}:{profile:LeadershipProfile;sourceNote?:string|null}){return <article className="leadership-card"><span className="icon-box"><Users size={24}/></span><p className="eyebrow">{profile.role}</p><h3>{profile.name}</h3>{profile.email&&<p><a className="text-link" href={`mailto:${profile.email}`} style={{overflowWrap:"anywhere"}}>{profile.email}</a></p>}{profile.biography&&<p>{profile.biography}</p>}{sourceNote&&<p className="muted">{sourceNote}</p>}</article>}
export function ProjectCard({project}:{project:ResearchProjectSummary}){return <article className="programme-card"><StatusIndicator>{PROJECT_STATUS_LABELS[project.status]}</StatusIndicator><h3><Link href={`/research/projects/${project.slug}`}>{project.title}</Link></h3><p style={{whiteSpace:'pre-line'}}>{project.summary}</p><Link className="text-link" href={`/research/projects/${project.slug}`}>Project details</Link></article>}
export function PublicationItem({publication:p}:{publication:Publication}){
 return <article className={`publication-item ${publicationStyles.item}`}>
  <p className="eyebrow">{p.type} · {p.year}</p><h3>{p.title}</h3><p>{p.authors.join(', ')}</p>
  {p.journal&&<p>{p.journal}</p>}{p.areaTitle&&<p>{p.areaTitle}</p>}
  {p.notice&&<p className={publicationStyles.notice}><strong>Publication notice: </strong>{p.notice}</p>}
  <p className={publicationStyles.abstract}>{p.abstract}</p>
  {p.licence&&<p>Licence: {p.licence}</p>}
  {p.projects?.length ? <p>Related projects: {p.projects.map((project,index)=><span key={project.slug}>{index>0?', ':''}<Link className="text-link" href={`/research/projects/${project.slug}`}>{project.title}</Link></span>)}</p> : null}
  <div className={publicationStyles.links}>
   {p.doi&&<a className="text-link" href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener noreferrer">Read publication at DOI</a>}
   {!p.doi&&p.url&&<a className="text-link" href={p.url} target="_blank" rel="noopener noreferrer">Read journal article</a>}
   {p.approvedPdfUrl&&<a className="text-link" href={p.approvedPdfUrl} target="_blank" rel="noopener noreferrer">View approved PDF</a>}
  </div>
 </article>;
}
export function NewsCard({article}:{article:NewsArticle}){return <article className="programme-card"><p className="eyebrow">{article.category} · <time dateTime={article.date}>{new Intl.DateTimeFormat('en-IN',{dateStyle:'long',timeZone:'Asia/Kolkata'}).format(new Date(article.date))}</time></p><h3><Link href={`/news/${article.slug}`}>{article.title}</Link></h3><p>{article.summary}</p><Link href={`/news/${article.slug}`} className="text-link">Read announcement</Link></article>}
export function Principles(){return <div className="principle-grid">{[[ShieldCheck,'Scientific integrity','Ethical review, responsible methods and respect for research participants.'],[Users,'Public benefit','A commitment to knowledge that addresses the needs of society.'],[BookOpen,'Shared knowledge','Scientific exchange, education and evidence-based understanding.']].map(([Icon,title,text])=>{const I=Icon as typeof ShieldCheck;return <article key={String(title)}><I size={28} strokeWidth={1.4}/><h3>{String(title)}</h3><p>{String(text)}</p></article>})}</div>}
