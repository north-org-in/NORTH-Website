import { categories } from './contact.ts';

export function getEnquiryCategory(value: string | string[] | undefined): typeof categories[number] {
  return categories.find(category => category === value) ?? 'General Enquiry';
}
