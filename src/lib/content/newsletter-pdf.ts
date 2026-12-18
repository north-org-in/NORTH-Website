/** Only approved PDF assets from this project's public dataset become downloads. */
export function newsletterPdfDownload(value: unknown, config: {projectId:string;dataset:string}, slug: string): string | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,199}$/.test(slug)) return;
  const asset=value as {url?:unknown;mimeType?:unknown};
  if (asset.mimeType!=='application/pdf' || typeof asset.url!=='string') return;
  try {
    const url=new URL(asset.url);
    const prefix=`/files/${config.projectId}/${config.dataset}/`;
    if (url.origin!=='https://cdn.sanity.io' || url.username || url.password || !url.pathname.startsWith(prefix) ||
      !/^[a-zA-Z0-9_-]+\.pdf$/.test(url.pathname.slice(prefix.length))) return;
    url.search='';url.hash='';
    // Sanity sets Content-Disposition for cross-origin downloads when dl is supplied.
    url.searchParams.set('dl',`north-${slug}.pdf`);
    return url.href;
  } catch { return; }
}
