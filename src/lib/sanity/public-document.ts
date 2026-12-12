import 'server-only';
import { notFound } from 'next/navigation';
import { isProjectSlug } from '../content/research-projects';
import { getPublicPages, getNewsletterIssues, getResearchAreas, getProgrammes } from './content';

export async function publicDocument<T extends {slug:string}>(slug:string, load:()=>Promise<{status:string;records:T[]}>) {
  if(!isProjectSlug(slug))notFound();
  const result=await load();
  const item=result.records.find(item=>item.slug===slug);
  if(!item && result.status==='unavailable')throw new Error('Published information is temporarily unavailable.');
  if(!item)notFound();
  return item;
}
export const getPublicPage=(slug:string)=>publicDocument(slug,getPublicPages);
export const getNewsletterIssue=(slug:string)=>publicDocument(slug,getNewsletterIssues);
export const getResearchArea=(slug:string)=>publicDocument(slug,getResearchAreas);
export const getProgramme=(slug:string)=>publicDocument(slug,getProgrammes);
