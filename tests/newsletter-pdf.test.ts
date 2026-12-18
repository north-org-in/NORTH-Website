import test from 'node:test';
import assert from 'node:assert/strict';
import { newsletterPdfDownload } from '../src/lib/content/newsletter-pdf.ts';
import { normalizeNewsletters } from '../src/lib/content/cms.ts';

const config={projectId:'wj4vu7kl',dataset:'production'};
const pdf={url:'https://cdn.sanity.io/files/wj4vu7kl/production/abc123.pdf',mimeType:'application/pdf'};
const edition={_id:'published',_type:'newsletterIssue',title:'December edition',slug:{current:'december-2026'},subject:'Research updates',issueDate:'2026-12-18'};

test('valid project PDFs receive a CDN download parameter with a readable filename',()=>{
  const url=new URL(newsletterPdfDownload(pdf,config,'december-2026')!);
  assert.equal(url.origin,'https://cdn.sanity.io');
  assert.equal(url.searchParams.get('dl'),'north-december-2026.pdf');
  assert.equal(url.pathname,'/files/wj4vu7kl/production/abc123.pdf');
});

test('downloads reject other datasets, external hosts, credentials and non-PDF assets',()=>{
  for(const value of [null,{}, {...pdf,mimeType:'text/html'}, {...pdf,url:pdf.url.replace('production','private')},
    {...pdf,url:pdf.url.replace('wj4vu7kl','other')}, {...pdf,url:'https://example.org/abc123.pdf'},
    {...pdf,url:pdf.url.replace('https:','http:')}, {...pdf,url:pdf.url.replace('cdn.sanity.io','cdn.sanity.io.evil.test')},
    {...pdf,url:pdf.url.replace('cdn.sanity.io','user:password@cdn.sanity.io')},
    {...pdf,url:pdf.url.replace('.pdf','.html')}, {...pdf,url:pdf.url.replace('abc123.pdf','nested/abc123.pdf')}]) {
    assert.equal(newsletterPdfDownload(value,config,'december-2026'),undefined);
  }
  assert.equal(newsletterPdfDownload(pdf,config,'../private'),undefined);
});

test('existing URL queries and fragments cannot override the download filename',()=>{
  const url=new URL(newsletterPdfDownload({...pdf,url:pdf.url+'?dl=old.pdf&unused=value#fragment'},config,'december-2026')!);
  assert.equal(url.search,'?dl=north-december-2026.pdf');assert.equal(url.hash,'');
});

test('missing or invalid PDFs keep editions visible without creating a broken download',()=>{
  assert.equal(normalizeNewsletters([edition],config)[0].pdfDownloadUrl,undefined);
  assert.equal(normalizeNewsletters([{...edition,pdf:{...pdf,mimeType:'image/jpeg'}}],config)[0].pdfDownloadUrl,undefined);
  assert.match(normalizeNewsletters([{...edition,pdf}],config)[0].pdfDownloadUrl!,/\?dl=north-december-2026\.pdf$/);
  assert.equal(normalizeNewsletters([{...edition,pdf}],undefined)[0].pdfDownloadUrl,undefined);
  assert.deepEqual(normalizeNewsletters([{...edition,_id:'drafts.private',pdf}],config),[]);
});
