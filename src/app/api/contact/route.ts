import { NextResponse } from 'next/server';
import { contactSchema } from '@/lib/validation/contact';
import { contactEnabled,rateLimit } from '@/lib/contact';
export async function POST(request:Request){
 if(!contactEnabled())return NextResponse.json({message:'Online enquiries are not yet available.'},{status:503});
 const expectedOrigin=process.env.NEXT_PUBLIC_SITE_URL?new URL(process.env.NEXT_PUBLIC_SITE_URL).origin:new URL(request.url).origin;
 if(request.headers.get('origin')!==expectedOrigin)return NextResponse.json({message:'Request could not be accepted.'},{status:403});
 if(!request.headers.get('content-type')?.includes('application/json'))return NextResponse.json({message:'Use a JSON request.'},{status:415});
 try{
  const body=await request.text();if(new TextEncoder().encode(body).length>20000)return NextResponse.json({message:'Enquiry is too long.'},{status:413});
  let raw:unknown;try{raw=JSON.parse(body)}catch{return NextResponse.json({message:'Invalid request.'},{status:400})}
  const parsed=contactSchema.safeParse(raw);if(!parsed.success)return NextResponse.json({message:'Please check your enquiry details.'},{status:400});
  // Vercel supplies this trusted header; use the hosting provider's trusted IP header if migrating.
  const ip=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'shared';
  if(!await rateLimit(ip))return NextResponse.json({message:'Too many enquiries. Please try again later.'},{status:429,headers:{'Retry-After':'3600'}});
  const d=parsed.data;
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${process.env.CONTACT_API_KEY}`,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.CONTACT_FROM,to:[process.env.CONTACT_TO],reply_to:d.email,subject:`NORTH enquiry: ${d.subject}`,text:`Name: ${d.name}\nEmail: ${d.email}\nOrganisation: ${d.organisation||'Not supplied'}\nCategory: ${d.category}\n\n${d.message}`}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)return NextResponse.json({message:'Your enquiry could not be sent. Please try again later.'},{status:502});
  const result=await response.json() as {id?:string};if(!result.id)return NextResponse.json({message:'Delivery could not be confirmed.'},{status:502});
  return NextResponse.json({message:'Your enquiry has been accepted for delivery. Thank you for contacting NORTH.'});
 }catch{return NextResponse.json({message:'Enquiries are temporarily unavailable. Please try again later.'},{status:503})}
}
