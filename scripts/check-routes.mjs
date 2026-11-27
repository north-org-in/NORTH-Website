const base=process.env.QA_BASE_URL || 'http://127.0.0.1:3000';
const pending=['/'],seen=new Set(),pages=new Map(),anchors=[],assets=new Set(),titles=new Map();let failures=0;
const fail=(...message)=>{console.error(...message);failures++};
while(pending.length){
 const path=pending.shift();if(seen.has(path))continue;seen.add(path);
 const r=await fetch(base+path),html=await r.text();pages.set(path,html);
 if(r.status!==200){fail(path,r.status);continue}
 if((html.match(/<h1(?:\s|>)/g)||[]).length!==1)fail(path,'must have one H1');
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 if(!title)fail(path,'missing title');else if(titles.has(title))fail(path,'duplicate title with',titles.get(title));else titles.set(title,path);
 if(!/<meta name="description" content="[^"]+"/.test(html))fail(path,'missing meta description');
 for(const [header,value] of [['x-content-type-options','nosniff'],['x-frame-options','DENY']])if(r.headers.get(header)!==value)fail(path,'missing security header',header);
 for(const match of html.matchAll(/href="([^"<>]+)"/g)){
  const href=match[1].replaceAll('&amp;','&');if(!href.startsWith('/')&&!href.startsWith('#'))continue;
  const url=new URL(href,base+path),route=url.pathname;
  if(route.startsWith('/_next')||/\.[a-z0-9]+$/i.test(route))continue;
  if(url.hash)anchors.push({from:path,to:route,id:decodeURIComponent(url.hash.slice(1))});
  if(!seen.has(route)&&!pending.includes(route))pending.push(route);
 }
 for(const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)){const src=match[1].replaceAll('&amp;','&');if(src.startsWith('/'))assets.add(src)}
}
for(const {from,to,id} of anchors){const html=pages.get(to);if(html&&!html.includes(`id="${id}"`))fail(from,'broken fragment',to+'#'+id)}
for(const asset of assets){const r=await fetch(base+asset);if(!r.ok)fail('image',asset,r.status)}
for(const path of ['/missing','/news/unpublished','/research/projects/unpublished','/research/areas/missing','/programmes/missing']){const r=await fetch(base+path);if(r.status!==404){console.error(path,'expected 404, got',r.status);failures++}}
const contact=await fetch(base+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});if(contact.status!==503){console.error('Unconfigured contact must return 503');failures++}
for(const path of ['/robots.txt','/sitemap.xml','/icon.svg','/opengraph-image']){const r=await fetch(base+path);if(!r.ok)fail(path,r.status)}
console.log(`Checked ${seen.size} linked pages, metadata, security headers, ${anchors.length} fragments, ${assets.size} images, five missing routes, SEO assets and disabled contact endpoint. Failures: ${failures}`);process.exitCode=failures?1:0;
