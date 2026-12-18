import 'server-only';
import { cache } from 'react';
import { createPublishedSanityClient } from './client';
import { featureEnabled, sanityPublicConfig } from '../platform/config';
import { normalizeAreas, normalizeProgrammes, normalizeCommunity, normalizeNewsletters, normalizePages, normalizeSettings, mergeContent } from '../content/cms';
import { getResearchAreas as localAreas, getProgrammes as localProgrammes, getCommunityInitiatives as localCommunity } from '../content';
import { institution } from '../../content/institution';

type ContentType = 'researchArea'|'programme'|'communityInitiative'|'newsletterIssue'|'page'|'siteSettings';
type Status = 'ready'|'local'|'unavailable';
const fields: Record<ContentType,string> = {
  researchArea: 'title,slug,summary,body,shortTitle,icon,objectives',
  programme: 'title,slug,summary,body,status,objectives',
  communityInitiative: 'title,slug,summary,body,category,status,startDate,endDate,location,cover{asset,alt,caption,crop,hotspot},gallery[]{asset,alt,caption,crop,hotspot}',
  newsletterIssue: 'title,slug,subject,previewText,issueDate,body,"pdf":pdf.asset->{url,mimeType}',
  page: 'title,slug,summary,body',
  siteSettings: 'organisationName,publicEmail,description',
};
const read = cache(async (type:ContentType):Promise<{status:Status;data:unknown}> => {
  if (!featureEnabled(process.env.NORTH_SANITY_ENABLED,'NORTH_SANITY_ENABLED')) return {status:'local',data:[]};
  try {
    const data = await createPublishedSanityClient().withConfig({useCdn:false,timeout:8000,maxRetries:0})
      .fetch<unknown>(`*[_type == $type && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(_updatedAt desc) {_id,_type,${fields[type]}}`,
        {type},{next:{revalidate:60,tags:[`north-${type}`]}});
    return {status:'ready',data};
  } catch {
    console.error(`NORTH ${type} content could not be refreshed.`);
    return {status:'unavailable',data:[]};
  }
});
export const getResearchAreas = cache(async () => {const result=await read('researchArea');return {status:result.status,records:mergeContent(localAreas(),normalizeAreas(result.data))};});
export const getProgrammes = cache(async () => {const result=await read('programme');return {status:result.status,records:mergeContent(localProgrammes(),normalizeProgrammes(result.data))};});
export const getCommunityStories = cache(async () => {
  const result=await read('communityInitiative');
  return {status:result.status,records:result.status==='local'?localCommunity():result.status==='ready'?normalizeCommunity(result.data,sanityPublicConfig(process.env)):[]};
});
export const getNewsletterIssues = cache(async () => {const result=await read('newsletterIssue');return {status:result.status,records:normalizeNewsletters(result.data,result.status==='ready'?sanityPublicConfig(process.env):undefined)};});
export const getPublicPages = cache(async () => {const result=await read('page');return {status:result.status,records:normalizePages(result.data)};});
export const getSiteSettings = cache(async () => {
  const result=await read('siteSettings');
  const values=normalizeSettings(result.data);
  return {...institution,fullName:values.organisationName||institution.fullName,email:values.publicEmail||institution.email,description:values.description||institution.description};
});
