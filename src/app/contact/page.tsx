import { institution } from '@/content/institution';
import { PageHero,Section } from '@/components/layout';
import { ContactForm } from '@/components/contact-form';
import { contactEnabled } from '@/lib/contact';
import { pageMetadata } from '@/lib/metadata';
import { getEnquiryCategory } from '@/lib/validation/enquiry-category';
export const dynamic='force-dynamic';
export const metadata=pageMetadata('Contact','Institutional, research and academic enquiries for NORTH.','/contact');
export default async function Contact({searchParams}:{searchParams:Promise<{category?:string|string[]}>}){const {category}=await searchParams;return <><PageHero eyebrow="Contact" title="Good conversations begin with a shared purpose." description="For research, academic, media and general institutional enquiries about NORTH and its proposed activities."/><Section><div className="contact-layout"><aside><p className="eyebrow">Connect with NORTH</p><h2>Research starts<br/>with an exchange.</h2><p>We intend to develop connections with researchers, academic institutions and organisations working towards better human health.</p><div className="contact-aside-note"><h3>Email us</h3><a className="text-link" href={`mailto:${institution.email}`}>{institution.email}</a></div><div className="contact-aside-note"><h3>Our formation stage</h3><p>NORTH is under incorporation. For institutional enquiries, please email our office. Online form submissions are not yet available.</p></div><div className="contact-aside-note"><h3>Medical enquiries</h3><p>This website does not provide consultations, medical advice or emergency services.</p></div></aside><ContactForm enabled={contactEnabled()} defaultCategory={getEnquiryCategory(category)}/></div></Section></>}
