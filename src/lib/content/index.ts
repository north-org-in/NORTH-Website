import { researchAreas } from '@/content/research';
import { programmes } from '@/content/programmes';
import { communityInitiatives } from '@/content/community-initiatives';
import type { ResearchProject, Publication, NewsArticle, LeadershipProfile, Event, Collaboration, InstitutionalDocument } from '@/types/content';
// Only verified, institutionally approved records belong in these collections.
export const projects: ResearchProject[] = [];
export const publications: Publication[] = [];
export const news: NewsArticle[] = [];
export const events: Event[] = [];
export const collaborations: Collaboration[] = [];
export const documents: InstitutionalDocument[] = [];
export const getResearchAreas = () => researchAreas;
export const getResearchProjects = () => projects;
export const getPublications = () => publications;
export const getNewsArticles = () => news;
export const getProgrammes = () => programmes;
export const getCommunityInitiatives = () => communityInitiatives.filter(initiative => initiative.published);
export const getEvents = () => events;
export const getCollaborations = () => collaborations;
export const getInstitutionalDocuments = () => documents;
export const getLeadershipProfiles = (): LeadershipProfile[] => [
 {name:'Dr. Kulwant',role:'Proposed Director',source:'Grounds for Application, signatory'},
 {name:'Dr. Priyanka Joshi',role:'Proposed Director',source:'Grounds for Application, signatory'},
];
