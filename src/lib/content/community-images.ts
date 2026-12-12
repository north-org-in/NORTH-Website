export function communityImageLoader({src,width,quality=75}:{src:string;width:number;quality?:number}) {
  const url=new URL(src);
  if(url.origin!=='https://cdn.sanity.io'||!url.pathname.startsWith('/images/'))throw new Error('Community images must use the Sanity CDN.');
  url.searchParams.set('w',String(Math.max(1,Math.min(2400,Math.round(width)))));
  url.searchParams.set('q',String(Math.max(1,Math.min(90,quality))));
  url.searchParams.set('auto','format');
  return url.href;
}
