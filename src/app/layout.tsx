import type { Metadata } from 'next';
import { Inter,Manrope } from 'next/font/google';
import { SiteHeader } from '@/components/header';
import { SiteFooter } from '@/components/layout';
import { getSiteSettings } from '@/lib/sanity/content';
import './globals.css';
const inter=Inter({subsets:['latin'],variable:'--font-inter',display:'swap'});
const manrope=Manrope({subsets:['latin'],variable:'--font-manrope',display:'swap'});
const siteUrl=process.env.NEXT_PUBLIC_SITE_URL;
export const revalidate=60;
export async function generateMetadata():Promise<Metadata>{const institution=await getSiteSettings();return {...(siteUrl?{metadataBase:new URL(siteUrl)}:{}),title:{default:'NORTH | Research with purpose. Science for better health.',template:'%s | NORTH'},description:institution.description,openGraph:{type:'website',siteName:institution.fullName,title:'NORTH — Advancing research. Improving human health.',description:institution.description},twitter:{card:'summary_large_image',title:'NORTH — Research with purpose',description:institution.description},robots:siteUrl?{index:true,follow:true}:{index:false,follow:true}};}
export default async function RootLayout({children}:{children:React.ReactNode}) {
  const settings=await getSiteSettings();
  return (
    <html lang="en-IN">
      {/* Grammarly can inject data-gr-* attributes before React hydrates.
          Limit suppression to body attributes; descendants still report mismatches. */}
      <body className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader organisationName={settings.fullName}/>
        <main id="main">{children}</main>
        <SiteFooter settings={settings}/>
      </body>
    </html>
  );
}
