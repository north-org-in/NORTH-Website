import { z } from 'zod';
export const categories=['General Enquiry','Research Collaboration','Academic Collaboration','Media Enquiry','Other'] as const;
export const contactSchema=z.object({name:z.string().trim().min(2,'Enter your full name.').max(100),email:z.email('Enter a valid email address.').max(254),organisation:z.string().trim().max(200).optional(),category:z.enum(categories),subject:z.string().trim().min(5,'Enter a subject of at least 5 characters.').max(200),message:z.string().trim().min(20,'Please provide at least 20 characters.').max(5000),website:z.string().max(0,'Submission could not be accepted.').optional()});
export type ContactInput=z.infer<typeof contactSchema>;
