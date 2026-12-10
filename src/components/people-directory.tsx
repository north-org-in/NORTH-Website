'use client';

import Image from 'next/image';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { PEOPLE_GROUPS, initialPeopleGroup, peopleInGroup, portraitImageLoader, type PeopleDirectoryData, type PeopleGroup, type Person, type PersonPortrait } from '@/lib/content/people';
import styles from './people-directory.module.css';

function Portrait({ portrait, name }: { portrait: PersonPortrait | null; name: string }) {
  const [failed, setFailed] = useState(false);
  const words = name.split(/\s+/);
  const initials = `${words[0]?.[0] ?? ''}${words.length > 1 ? words.at(-1)?.[0] ?? '' : ''}`;
  return <div className={styles.portrait}>
    {portrait && !failed ? <Image
      src={portrait.src} loader={portraitImageLoader} width={560} height={700}
      sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) calc((100vw - 88px) / 2), (max-width: 1432px) calc((100vw - 160px) / 3), 424px"
      alt={portrait.alt} loading="lazy" decoding="async" onError={() => setFailed(true)}
      placeholder={portrait.blurDataURL ? 'blur' : 'empty'} blurDataURL={portrait.blurDataURL}
    /> : <span className={styles.initials} aria-hidden="true">{initials}</span>}
  </div>;
}

function PersonCard({ person, group }: { person: Person; group: PeopleGroup }) {
  const groupRole = person.memberships.find(membership => membership.group === group)?.role;
  return <article className={styles.card}>
    <Portrait key={person.portrait?.src ?? 'no-portrait'} portrait={person.portrait} name={person.name} />
    <div className={styles.cardBody}>
      <h4>{person.name}</h4>
      <p className={styles.role}>{groupRole || person.role}</p>
      {groupRole && groupRole !== person.role && <p className={styles.affiliation}>{person.role}</p>}
      {person.email && <a className={styles.email} href={`mailto:${encodeURIComponent(person.email).replace('%40', '@')}`}>{person.email}</a>}
      {person.biography.length > 0 && <details className={styles.biography}>
        <summary>Read biography<span className={styles.srOnly}> of {person.name}</span></summary>
        <div>{person.biography.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </details>}
    </div>
  </article>;
}

export function PeopleDirectory({ people, status }: PeopleDirectoryData) {
  const [active, setActive] = useState<PeopleGroup>(() => initialPeopleGroup(people));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const category = PEOPLE_GROUPS.find(group => group.id === active)!;
  const members = peopleInGroup(people, active);

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % PEOPLE_GROUPS.length;
    else if (event.key === 'ArrowLeft') next = (index + PEOPLE_GROUPS.length - 1) % PEOPLE_GROUPS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = PEOPLE_GROUPS.length - 1;
    else return;
    event.preventDefault();
    setActive(PEOPLE_GROUPS[next].id);
    buttons.current[next]?.focus();
  }

  return <div className={styles.directory}>
    <div className={styles.tabs} role="tablist" aria-label="Our people categories">
      {PEOPLE_GROUPS.map((group, index) => <button
        key={group.id} ref={element => { buttons.current[index] = element; }} type="button" role="tab"
        id={`${id}-tab-${group.id}`} aria-controls={`${id}-panel-${group.id}`} aria-selected={active === group.id}
        tabIndex={active === group.id ? 0 : -1} onClick={() => setActive(group.id)} onKeyDown={event => moveTab(event, index)}
      >{group.label}{status !== 'unavailable' && <span className={styles.count}>{peopleInGroup(people, group.id).length}</span>}</button>)}
    </div>
    {PEOPLE_GROUPS.map(group => <div
      key={group.id} id={`${id}-panel-${group.id}`} role="tabpanel" aria-labelledby={`${id}-tab-${group.id}`}
      hidden={group.id !== active} tabIndex={0} className={styles.panel}
    >{group.id === active && <>
      <div className={styles.groupHeading}><h3>{category.label}</h3><p>{category.description}</p></div>
      <p className={styles.srOnly} role="status">{members.length} {members.length === 1 ? 'profile' : 'profiles'} in {category.label}</p>
      {members.length ? <div className={styles.grid}>{members.map(person => <PersonCard key={person.id} person={person} group={active} />)}</div>
        : <div className={styles.empty}><p>{status === 'unavailable'
          ? 'Our people directory is temporarily unavailable. Please try again shortly.'
          : 'Profiles for this group will be shared here once confirmed.'}</p></div>}
    </>}</div>)}
  </div>;
}
