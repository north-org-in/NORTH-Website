'use client';

import Image from 'next/image';
import { communityImageLoader } from '@/lib/content/community-images';
import { ProjectBody } from './project-body';
import { useRef, useState } from 'react';
import { CalendarDays, MapPin, Images, Search, Users, X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { CommunityInitiative } from '@/types/content';
import { filterCommunityInitiatives, formatCommunityDate, getCommunityPhotos } from '@/lib/content/community';
import { Section, SectionHeading, StatusIndicator } from '@/components/layout';

const statusLabels = {ongoing:'Ongoing', upcoming:'Upcoming', completed:'Completed'};

function InitiativeCard({initiative}: {initiative: CommunityInitiative}) {
  return <article className="community-card" id={`initiative-${initiative.slug}`}>
    {initiative.cover && <figure style={{margin:0}}><div className="community-cover"><Image loader={initiative.cover.src.startsWith('https://cdn.sanity.io/images/')?communityImageLoader:undefined} src={initiative.cover.src} alt={initiative.cover.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw"/></div>{initiative.cover.caption&&<figcaption style={{padding:'12px 24px 0',fontSize:'.8rem'}}>{initiative.cover.caption}</figcaption>}</figure>}
    <div className="community-card-body">
      <div className="community-card-meta"><span className="eyebrow">{initiative.category}</span><StatusIndicator>{statusLabels[initiative.status]}</StatusIndicator></div>
      <h3>{initiative.title}</h3>
      <div className="community-metadata"><span><CalendarDays size={16} aria-hidden="true"/><time dateTime={initiative.startDate}>{formatCommunityDate(initiative.startDate)}</time>{initiative.endDate && <> – <time dateTime={initiative.endDate}>{formatCommunityDate(initiative.endDate)}</time></>}</span>{initiative.location && <span><MapPin size={16} aria-hidden="true"/>{initiative.location}</span>}</div>
      <p>{initiative.summary}</p>
      {(initiative.body?.length || initiative.description.length > 0 || initiative.updates?.length || initiative.resources?.length) ? <details className="community-details"><summary>Read activity details</summary>
        {initiative.body?.length?<ProjectBody body={initiative.body}/>:initiative.description.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        {!!initiative.updates?.length && <div className="community-updates"><h4>Latest updates</h4>{initiative.updates.toSorted((a,b) => b.date.localeCompare(a.date)).map((update,index) => <article key={index}><time dateTime={update.date}>{formatCommunityDate(update.date)}</time><h5>{update.title}</h5><p>{update.text}</p></article>)}</div>}
        {!!initiative.resources?.length && <ul className="community-resources">{initiative.resources.map(resource => <li key={resource.url}><a className="text-link" href={resource.url}>{resource.title}</a></li>)}</ul>}
      </details> : null}
      {initiative.photos.length > 0 && <a className="text-link community-photo-link" href="#community-gallery">View activity photos</a>}
    </div>
  </article>;
}

function ActivitySection({records, status}: {records: CommunityInitiative[]; status: CommunityInitiative['status']}) {
  const heading = status === 'ongoing' ? 'Ongoing initiatives' : status === 'upcoming' ? 'Upcoming initiatives' : 'Past initiatives';
  const ordered = status === 'upcoming' ? records.toSorted((a,b) => a.startDate.localeCompare(b.startDate)) : records;
  return <section className="community-activity-section" aria-labelledby={`community-${status}-title`}>
    <div className="community-section-label"><p className="eyebrow">{status === 'ongoing' ? 'In the community' : status === 'upcoming' ? 'Looking ahead' : 'Activity highlights'}</p><h2 id={`community-${status}-title`}>{heading}</h2></div>
    {ordered.length ? <div className="community-card-grid">{ordered.map(record => <InitiativeCard key={record.slug} initiative={record}/>)}</div> : <div className="community-empty"><Users size={25} strokeWidth={1.4} aria-hidden="true"/><div><h3>{status === 'ongoing' ? 'No ongoing initiatives have been announced.' : status === 'upcoming' ? 'No upcoming initiatives have been announced.' : 'Community stories will appear here.'}</h3><p>{status === 'ongoing' ? 'Details of current activities will be shared here once confirmed.' : status === 'upcoming' ? 'Confirmed dates and activity information will be published as initiatives are announced.' : 'Completed activities and their highlights will be shared when available.'}</p></div></div>}
  </section>;
}

export function CommunityDirectory({records}: {records: CommunityInitiative[]}) {
  const [query,setQuery] = useState('');
  const [year,setYear] = useState('');
  const [category,setCategory] = useState('');
  const [status,setStatus] = useState('');
  const [selectedPhoto,setSelectedPhoto] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const filtered = filterCommunityInitiatives(records, {query,year,category,status});
  const photos = getCommunityPhotos(filtered);
  const photoIndex = photos.findIndex(photo => photo.key === selectedPhoto);
  const photo = photos[photoIndex];
  const years = [...new Set(records.map(record => record.startDate.slice(0,4)))].sort().reverse();
  const categories = [...new Set(records.map(record => record.category))].sort();
  const hasFilters = !!(query || year || category || status);

  function resetFilters() {setQuery('');setYear('');setCategory('');setStatus('');}
  function openPhoto(key: string) {
    setSelectedPhoto(key);
    requestAnimationFrame(() => dialog.current?.showModal());
  }
  function movePhoto(delta: number) {
    if (photos.length) setSelectedPhoto(photos[(photoIndex + delta + photos.length) % photos.length].key);
  }

  return <>
    <Section className="community-directory" id="ongoing-initiatives">
      <div className="filter-bar community-filters" aria-label="Filter community initiatives">
        <label className="search-label"><span>Search activities</span><div><Search size={18} aria-hidden="true"/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Activity, topic or location"/></div></label>
        <label>Year<select style={{backgroundRepeat:'no-repeat'}} value={year} onChange={event => setYear(event.target.value)}><option value="">All years</option>{years.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Health topic<select style={{backgroundRepeat:'no-repeat'}} value={category} onChange={event => setCategory(event.target.value)}><option value="">All topics</option>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Status<select style={{backgroundRepeat:'no-repeat'}} value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option><option value="ongoing">Ongoing</option><option value="upcoming">Upcoming</option><option value="completed">Completed</option></select></label>
        <button type="button" className="text-link" onClick={resetFilters}>Clear filters</button>
      </div>
      <p className="result-count" role="status">{filtered.length} {filtered.length === 1 ? 'initiative' : 'initiatives'}{hasFilters ? ' matching your filters' : ' announced'}</p>
      {hasFilters && filtered.length === 0 ? <div className="community-no-results"><h2>No activities match these filters.</h2><p>Try another search or clear your filters to see all announced activities.</p><button className="button button-outline" onClick={resetFilters}>Show all activities</button></div> : <>
        {(!status || status === 'ongoing') && <ActivitySection records={filtered.filter(record => record.status === 'ongoing')} status="ongoing"/>}
        {((!status && filtered.some(record => record.status === 'upcoming')) || status === 'upcoming') && <ActivitySection records={filtered.filter(record => record.status === 'upcoming')} status="upcoming"/>}
        {(!status || status === 'completed') && <ActivitySection records={filtered.filter(record => record.status === 'completed')} status="completed"/>}
      </>}
    </Section>
    <Section className="surface community-gallery-section" id="community-gallery">
      <SectionHeading eyebrow="From the community" title="Moments from our initiatives." description="Photographs, captions and stories from published community activities."/>
      {photos.length ? <div className="community-gallery">{photos.map(item => <figure key={item.key}><button type="button" className="community-photo-button" aria-label={`Enlarge photo: ${item.alt}`} aria-haspopup="dialog" onClick={() => openPhoto(item.key)}><Image loader={item.src.startsWith('https://cdn.sanity.io/images/')?communityImageLoader:undefined} src={item.src} alt={item.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw"/></button><figcaption><span>{item.initiative}</span>{item.caption && <p>{item.caption}</p>}{item.credit && <small>{item.credit}</small>}</figcaption></figure>)}</div> : <div className="community-empty community-gallery-empty"><Images size={28} strokeWidth={1.4} aria-hidden="true"/><div><h3>{hasFilters ? 'No photographs for this selection.' : 'Photographs will be shared with activity updates.'}</h3><p>{hasFilters ? 'Choose another topic or clear your filters to browse all available photographs.' : 'This gallery will bring together images and captions from confirmed community initiatives.'}</p></div></div>}
    </Section>
    <dialog ref={dialog} className="community-lightbox" aria-labelledby="community-photo-title" onClose={() => setSelectedPhoto(null)} onClick={event => {if (event.target === event.currentTarget) dialog.current?.close();}} onKeyDown={event => {
      if (event.key === 'ArrowRight') {event.preventDefault();movePhoto(1);}
      if (event.key === 'ArrowLeft') {event.preventDefault();movePhoto(-1);}
    }}>
      <div className="community-lightbox-heading"><h2 id="community-photo-title">{photo?.initiative || 'Community photograph'}</h2><button type="button" aria-label="Close photograph" onClick={() => dialog.current?.close()}><X size={22}/></button></div>
      {photo && <><div className="community-lightbox-image"><Image loader={photo.src.startsWith('https://cdn.sanity.io/images/')?communityImageLoader:undefined} src={photo.src} alt={photo.alt} fill sizes="(max-width: 1100px) 95vw, 1100px"/></div><div className="community-lightbox-caption"><p>{photo.caption || photo.alt}</p>{photo.credit && <small>{photo.credit}</small>}</div><div className="community-lightbox-controls"><button type="button" aria-label="Previous photograph" disabled={photos.length < 2} onClick={() => movePhoto(-1)}><ChevronLeft size={20}/></button><span aria-live="polite">{photoIndex + 1} of {photos.length}</span><button type="button" aria-label="Next photograph" disabled={photos.length < 2} onClick={() => movePhoto(1)}><ChevronRight size={20}/></button></div></>}
    </dialog>
  </>;
}
