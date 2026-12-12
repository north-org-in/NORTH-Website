import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAreas,normalizeProgrammes,normalizeCommunity,normalizeNewsletters,normalizePages,normalizeSettings,mergeContent,validDate,communityPhotograph } from '../src/lib/content/cms.ts';
import { communityImageLoader } from '../src/lib/content/community-images.ts';
import { filterCommunityInitiatives } from '../src/lib/content/community.ts';

const config={projectId:'wj4vu7kl',dataset:'production'};
const block={_type:'block',children:[{_type:'span',text:'Public body text',marks:[]}],markDefs:[]};
const row=(type:string,extra:Record<string,unknown>={})=>({_id:'published',_type:type,title:'Approved content',slug:{current:'approved-content'},summary:'Approved summary',body:[block],...extra});
const image={asset:{_ref:`image-${'a'.repeat(40)}-1200x800-jpg`},alt:'Approved photograph',caption:'Activity caption',crop:{left:0.1,right:0.1,top:0,bottom:0}};

test('all new collections exclude drafts, release versions, unsafe slugs and other document types',()=>{
  for(const type of ['page','researchArea','programme','newsletterIssue','communityInitiative']){
    const input=[row(type),row(type,{_id:'drafts.private'}),row(type,{_id:'versions.release.private'}),row('person'),row(type,{slug:{current:'../private'}}),null];
    assert.equal(normalizePages(input,type).length,1);
  }
  assert.deepEqual(normalizePages(null),[]);
});

test('research areas map public fields and safely retain rich text',()=>{
  const [area]=normalizeAreas([row('researchArea',{shortTitle:'Heart health',icon:'heart',objectives:['Public objective',null],body:[block,{_type:'html',html:'unsafe'}]})]);
  assert.equal(area.shortTitle,'Heart health');assert.equal(area.icon,'heart');assert.equal(area.source,'Sanity');
  assert.equal(area.body?.length,1);assert.deepEqual(area.objectives,['Public objective']);
  assert.deepEqual(normalizeAreas([row('researchArea',{shortTitle:'Heart health',icon:'unknown'})]),[]);
});

test('programme status is explicit and incomplete programmes stay off the website',()=>{
  for(const status of ['active','proposed'])assert.equal(normalizeProgrammes([row('programme',{status})])[0].status,status);
  assert.deepEqual(normalizeProgrammes([row('programme',{status:'planned'})]),[]);
  assert.deepEqual(normalizeProgrammes([row('programme',{status:'active',slug:{current:'community-initiatives'}})]),[]);
});

test('published overrides retain default order, append new slugs and never mutate local content',()=>{
  const defaults=[{slug:'first',title:'Original'},{slug:'second',title:'Second'}];
  const result=mergeContent(defaults,[{slug:'first',title:'Published edit'},{slug:'new',title:'New page'}]);
  assert.deepEqual(result.map(item=>item.title),['Published edit','Second','New page']);
  assert.equal(defaults[0].title,'Original');
});

test('newsletter editions use their real issue date and do not require preview text',()=>{
  const result=normalizeNewsletters([row('newsletterIssue',{slug:{current:'older'},issueDate:'2026-01-01',subject:'Older subject'}),row('newsletterIssue',{issueDate:'2026-12-12',subject:'Current subject',previewText:'Preview'})]);
  assert.equal(result[0].summary,'Preview');assert.equal(result[1].summary,'Older subject');
  assert.deepEqual(normalizeNewsletters([row('newsletterIssue',{issueDate:'2026-02-30',subject:'Invalid date'})]),[]);
  assert.equal(validDate('2024-02-29'),'2024-02-29');assert.equal(validDate('2026-02-29'),undefined);
});

test('settings use only published public fields and reject unsafe email addresses',()=>{
  const input=[row('siteSettings',{_id:'drafts.settings',organisationName:'Private'}),row('siteSettings',{organisationName:'NORTH public name',publicEmail:'office@north.org.in',description:'Public description',privateKey:'private-value'})];
  assert.deepEqual(normalizeSettings(input),{organisationName:'NORTH public name',publicEmail:'office@north.org.in',description:'Public description'});
  assert.equal(normalizeSettings([row('siteSettings',{organisationName:'NORTH',publicEmail:'unsafe\r\n@example.org'})]).publicEmail,undefined);
});

test('community stories require confirmed public metadata and retain safe bodies and photo captions',()=>{
  const [story]=normalizeCommunity([row('communityInitiative',{status:'ongoing',startDate:'2026-12-12',endDate:'2026-01-01',location:'Public venue',category:'Heart health',cover:image,gallery:[image,{asset:image.asset}],campId:'internal-camp-id'})],config);
  assert.equal(story.status,'ongoing');assert.equal(story.endDate,undefined);assert.equal(story.cover?.caption,'Activity caption');
  assert.equal(story.photos.length,1);assert.match(story.cover!.src,/cdn\.sanity\.io\/images\/wj4vu7kl\/production\//);
  assert.equal('campId' in story,false);
  assert.equal(filterCommunityInitiatives([story],{query:'Public body',year:'2026',category:'Heart health',status:'ongoing'}).length,1);
  assert.deepEqual(normalizeCommunity([row('communityInitiative',{status:'ongoing'})],config),[]);
});

test('community photographs require descriptive alt text, trusted image assets and responsive dimensions',()=>{
  assert.equal(communityPhotograph({...image,alt:''},config),undefined);
  assert.equal(communityPhotograph({...image,asset:{_ref:'https://example.org/photo.jpg'}},config),undefined);
  const photo=communityPhotograph(image,config)!;
  const url=new URL(communityImageLoader({src:photo.src,width:480,quality:75}));
  assert.equal(url.searchParams.get('w'),'480');assert.equal(url.searchParams.get('auto'),'format');
  assert.throws(()=>communityImageLoader({src:'https://example.org/photo.jpg',width:480}));
});
