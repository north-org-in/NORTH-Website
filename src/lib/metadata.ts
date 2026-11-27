import type { Metadata } from 'next';
export function pageMetadata(title:string,description:string,path:string):Metadata{return {title,description,alternates:process.env.NEXT_PUBLIC_SITE_URL?{canonical:path}:undefined,openGraph:{title:`${title} | NORTH`,description,url:process.env.NEXT_PUBLIC_SITE_URL?path:undefined},twitter:{title:`${title} | NORTH`,description}}}
