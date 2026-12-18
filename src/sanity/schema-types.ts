import { defineArrayMember, defineField, defineType } from 'sanity';

const title = () => defineField({ name: 'title', type: 'string', validation: rule => rule.required().max(300) });
const slug = (source = 'title') => defineField({ name: 'slug', type: 'slug', options: { source, maxLength: 100 }, validation: rule => rule.required() });
const summary = () => defineField({ name: 'summary', type: 'text', rows: 3, validation: rule => rule.required().max(1200) });
const body = () => defineField({ name: 'body', type: 'array', of: [defineArrayMember({ type: 'block' })] });
const publicImage = (name: string) => defineField({
  name, type: 'image', options: { hotspot: true },
  description: 'Public asset: upload only photographs approved for public availability.',
  fields: [defineField({ name: 'alt', title: 'Image description', type: 'string', validation: rule => rule.required().max(250) }),
    defineField({ name: 'caption', type: 'string', validation: rule => rule.max(500) })],
});
const personReferences = (name: string) => defineField({ name, type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'person' }] })] });

export const schemaTypes = [
  defineType({
    name: 'person', title: 'People profiles', type: 'document',
    fields: [
      defineField({ name: 'name', type: 'string', validation: rule => rule.required().max(150) }), slug('name'),
      defineField({ name: 'publicRole', type: 'string', validation: rule => rule.required().max(200) }),
      body(), publicImage('portrait'),
      defineField({ name: 'publicEmail', type: 'string', description: 'Only an approved public contact address.', validation: rule => rule.email() }),
      defineField({ name: 'memberships', title: 'Team categories', type: 'array',
        description: 'Choose at least one category so this profile appears in Our People. Publish the profile when it is approved for the website.',
        validation: rule => rule.required().min(1).max(4).custom(value => {
          if (!Array.isArray(value)) return true;
          const groups = value.map(item => (item as { group?: string })?.group).filter(Boolean);
          return new Set(groups).size === groups.length || 'Choose each team category only once.';
        }), of: [defineArrayMember({
        type: 'object', fields: [
          defineField({ name: 'group', type: 'string', options: { list: [
            { title: 'Governing Board', value: 'board' }, { title: 'Expert Advisory Committee', value: 'advisory' },
            { title: 'Institutional Ethics Committee', value: 'ethics' }, { title: 'NORTH Team', value: 'team' },
          ] }, validation: rule => rule.required() }),
          defineField({ name: 'role', title: 'Role in this group', type: 'string', description: 'Optional; the public role is used when this is empty.', validation: rule => rule.max(200) }),
          defineField({ name: 'displayOrder', type: 'number', initialValue: 0, validation: rule => rule.integer().min(0) }),
        ],
      })] }),
    ], preview: { select: { title: 'name', subtitle: 'publicRole', media: 'portrait' } },
  }),
  defineType({
    name: 'researchArea', title: 'Research areas', type: 'document',
    fields: [title(), slug(), summary(), body(),
      defineField({ name: 'shortTitle', type: 'string', validation: rule => rule.required().max(100) }),
      defineField({ name: 'icon', type: 'string', options: { list: ['microscope','people','flask','scan','heart','network'] }, validation: rule => rule.required() }),
      defineField({ name: 'objectives', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    ],
  }),
  defineType({
    name: 'programme', title: 'Programmes', type: 'document', fields: [title(),
      defineField({name:'slug',type:'slug',options:{source:'title',maxLength:100},validation:rule=>rule.required().custom(value=>value?.current==='community-initiatives'?'This slug is reserved for the Community Initiatives directory. Choose another slug.':true)}), summary(), body(),
      defineField({ name: 'status', type: 'string', options: { list: ['proposed','active'] }, initialValue: 'proposed', validation: rule => rule.required() }),
      defineField({ name: 'objectives', type: 'array', of: [defineArrayMember({ type: 'string' })] }),
    ],
  }),
  defineType({
    name: 'researchProject', title: 'Published research projects', type: 'document',
    description: 'Public project content only. Research drafts and review notes belong in the private researcher portal.',
    fields: [title(), slug(), summary(), body(),
      defineField({ name: 'sourceProjectId', type: 'string', readOnly: true }),
      defineField({ name: 'sourceRevision', type: 'number', readOnly: true }),
      defineField({ name: 'area', type: 'reference', to: [{ type: 'researchArea' }] }), personReferences('investigators'),
      defineField({ name: 'status', type: 'string', options: { list: ['planned','active','completed','withdrawn'] }, validation: rule => rule.required() }),
      defineField({ name: 'startDate', type: 'date' }), defineField({ name: 'endDate', type: 'date' }),
    ],
  }),
  defineType({
    name: 'publication', title: 'Approved publications', type: 'document',
    description: 'Only material approved for public release. Never upload a manuscript awaiting review here.',
    fields: [title(), slug(),
      defineField({ name: 'abstract', type: 'text', validation: rule => rule.required().max(10000) }),
      defineField({ name: 'authors', type: 'array', of: [defineArrayMember({ type: 'string' })], validation: rule => rule.required().min(1) }),
      defineField({ name: 'projects', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'researchProject' }] })] }),
      defineField({ name: 'area', type: 'reference', to: [{ type: 'researchArea' }] }),
      defineField({ name: 'sourceSubmissionId', type: 'string', readOnly: true }),
      defineField({ name: 'sourceRevision', type: 'number', readOnly: true }),
      defineField({ name: 'publishedAt', type: 'datetime', validation: rule => rule.required() }),
      defineField({ name: 'outputType', type: 'string', validation: rule => rule.required() }),
      defineField({ name: 'journal', type: 'string' }), defineField({ name: 'doi', type: 'string', description: 'An existing assigned DOI; do not invent identifiers.' }),
      defineField({ name: 'externalUrl', type: 'url', validation: rule => rule.uri({ scheme: ['https'] }) }),
      defineField({ name: 'approvedPdf', type: 'file', options: { accept: 'application/pdf' }, description: 'Publicly downloadable final version only.' }),
      defineField({ name: 'licence', type: 'string' }),
      defineField({ name: 'notice', type: 'text', description: 'Public correction or withdrawal notice when applicable.' }),
    ],
  }),
  defineType({
    name: 'communityInitiative', title: 'Community initiative stories', type: 'document',
    fields: [title(), slug(), summary(), body(),
      defineField({ name: 'campId', type: 'string', description: 'Optional internal Supabase camp UUID for a future registration link. Never enter participant details here.' }),
      defineField({ name: 'status', type: 'string', options: {list:['upcoming','ongoing','completed']}, validation: rule=>rule.required() }),
      defineField({ name: 'startDate', type: 'date', description: 'Confirmed public activity date.', validation: rule=>rule.required() }),
      defineField({ name: 'endDate', type: 'date', validation: rule=>rule.min(rule.valueOfField('startDate')) }),
      defineField({ name: 'location', type: 'string', description: 'Approved public venue or locality; never a participant address.', validation: rule=>rule.max(300) }),
      defineField({ name: 'category', type: 'string' }), publicImage('cover'),
      defineField({ name: 'gallery', type: 'array', of: [defineArrayMember({
        type: 'image', options: { hotspot: true }, fields: [
          defineField({ name: 'alt', type: 'string', validation: rule => rule.required().max(250) }),
          defineField({ name: 'caption', type: 'string', validation: rule => rule.max(500) }),
        ],
      })] }),
    ],
  }),
  defineType({
    name: 'newsletterIssue', title: 'Newsletter editions', type: 'document',
    description: 'Publishes to /newsletters and the homepage archive links. This does not send emails. Subscriber addresses and campaign approvals stay in Supabase.',
    fields: [title(), slug(),
      defineField({ name: 'subject', type: 'string', validation: rule => rule.required().max(200) }),
      defineField({ name: 'previewText', type: 'string', validation: rule => rule.max(250) }),
      defineField({ name: 'issueDate', type: 'date', validation: rule => rule.required() }), body(),
      defineField({name:'pdf',title:'Newsletter PDF',type:'file',options:{accept:'application/pdf',storeOriginalFilename:true},
        description:'Upload the final newsletter PDF approved for public release, then Publish. The website will show Download PDF. Files are public by URL.'}),
    ],
  }),
  defineType({
    name: 'page', title: 'Public pages', type: 'document', fields: [title(), slug(), summary(), body()],
    description: 'Publishes an additional public page at /pages/your-slug, listed in the Public pages directory. Existing designed website pages are kept separately.',
  }),
  defineType({
    name: 'siteSettings', title: 'Site settings', type: 'document', fields: [
      defineField({ name: 'organisationName', type: 'string', validation: rule => rule.required().max(200) }),
      defineField({ name: 'publicEmail', type: 'string', validation: rule => rule.email() }),
      defineField({ name: 'description', type: 'text', validation: rule => rule.max(1000) }),
    ],
    description: 'Publish organisation name, public contact email and website description. Maintain one settings document; the most recently updated published document is used.',
  }),
];
