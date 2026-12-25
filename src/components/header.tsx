'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { navigation, type DesktopMenuKey } from '@/content/navigation';
import styles from './header.module.css';

export function SiteHeader({organisationName='Northern Organisation for Research, Therapeutics & Health'}:{organisationName?:string}) {
  const path = usePathname();
  return <HeaderNavigation key={path} path={path} organisationName={organisationName}/>;
}

function HeaderNavigation({path,organisationName}: {path: string;organisationName:string}) {
  const [menu, setMenu] = useState<DesktopMenuKey | 'mobile' | null>(null);
  const header = useRef<HTMLElement>(null);
  const triggers = useRef<Partial<Record<DesktopMenuKey, HTMLButtonElement | null>>>({});
  const panels = useRef<Partial<Record<DesktopMenuKey, HTMLDivElement | null>>>({});
  const mobileToggle = useRef<HTMLButtonElement>(null);
  const leaveTimer = useRef<number | null>(null);

  function cancelClose() {
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    leaveTimer.current = null;
  }
  function close() {
    cancelClose();
    setMenu(null);
  }
  function open(key: DesktopMenuKey) {
    cancelClose();
    setMenu(key);
  }
  function focusFirst(key: DesktopMenuKey) {
    open(key);
    requestAnimationFrame(() => panels.current[key]?.querySelector<HTMLAnchorElement>('a')?.focus());
  }

  useEffect(() => () => {
    if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
        leaveTimer.current = null;
        setMenu(null);
        if (menu === 'mobile') mobileToggle.current?.focus();
        else triggers.current[menu]?.focus();
      }
    };
    const pointerdown = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenu(null);
    };
    const breakpoint = window.matchMedia('(max-width: 1000px)');
    const resize = () => {
      if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
      setMenu(null);
    };
    document.addEventListener('keydown', keydown);
    document.addEventListener('pointerdown', pointerdown);
    breakpoint.addEventListener('change', resize);
    return () => {
      document.removeEventListener('keydown', keydown);
      document.removeEventListener('pointerdown', pointerdown);
      breakpoint.removeEventListener('change', resize);
    };
  }, [menu]);

  return <header className={styles.header} ref={header}
    onPointerEnter={cancelClose}
    onPointerLeave={event => {
      if (event.pointerType !== 'mouse' || menu === 'mobile') return;
      cancelClose();
      leaveTimer.current = window.setTimeout(() => setMenu(null), 160);
    }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
    }}
    onClickCapture={event => {
      if (event.target instanceof Element && event.target.closest('a')) close();
    }}>
    <div className={styles.utility}><div className="container">
      <span>{organisationName}</span>
      <span>Science in the service of society</span>
    </div></div>
    <div className={`container ${styles.main}`}>
      <Link href="/" aria-label="NORTH home" className={styles.brand}>
        <Image className={styles.logo} src="/images/brand/north-emblem.png" alt="" width={112} height={112}
          sizes="(max-width: 380px) 80px, (max-width: 700px) 88px, (max-width: 1000px) 96px, 112px" loading="eager"/>
        <span className={styles.wordmark}>NORTH<span className={styles.brandDot}>.</span></span>
      </Link>
      <nav aria-label="Main navigation" className={styles.desktopNav}>
        {navigation.map(item => {
          const key = item.menu;
          if (!key || !item.items) return <Link key={item.href} href={item.href}
            aria-current={path === item.href ? 'page' : undefined}
            onPointerEnter={event => {if (event.pointerType === 'mouse') close();}}>{item.label}</Link>;
          return <div className={styles.group} key={key}
            onPointerEnter={event => {
              if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 1001px) and (hover: hover)').matches) open(key);
            }}
            onBlur={event => {if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();}}>
            <Link href={item.href} aria-current={path.startsWith(item.href) ? 'page' : undefined}
              onFocus={() => open(key)} onKeyDown={event => {
                if (event.key === 'ArrowDown') {event.preventDefault();focusFirst(key);}
              }}>{item.label}</Link>
            <button ref={node => {triggers.current[key] = node;}} className={styles.toggle}
              aria-label={`${item.label} menu`} aria-expanded={menu === key} aria-controls={`${key}-navigation`}
              onClick={() => {if (menu === key) close();else open(key);}}
              onKeyDown={event => {if (event.key === 'ArrowDown') {event.preventDefault();focusFirst(key);}}}>
              <ChevronDown size={14} aria-hidden="true"/>
            </button>
            <div className={styles.megaPanel} id={`${key}-navigation`} ref={node => {panels.current[key] = node;}}
              hidden={menu !== key} data-columns={Math.min(item.items.length,4)} onPointerEnter={cancelClose}>
              <ul className={`container ${styles.grid}`}>
                {item.items.map(subitem => <li key={subitem.href}><Link href={subitem.href} className={styles.megaLink}
                  aria-current={!subitem.href.includes('#') && path === subitem.href ? 'page' : undefined}>
                  <span className={styles.title}>{subitem.label}</span>
                  <span className={styles.description}>{subitem.description}</span>
                </Link></li>)}
              </ul>
            </div>
          </div>;
        })}
      </nav>
      <Link className={styles.contact} href="/contact">Contact us</Link>
      <button ref={mobileToggle} className={styles.mobileToggle} aria-label={menu === 'mobile' ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menu === 'mobile'} aria-controls="mobile-nav" onClick={() => {cancelClose();setMenu(menu === 'mobile' ? null : 'mobile');}}>
        {menu === 'mobile' ? <X/> : <Menu/>}
      </button>
    </div>
    <nav id="mobile-nav" className={styles.mobileNav} hidden={menu !== 'mobile'} aria-label="Mobile navigation">
      {navigation.map(item => item.items ? <details key={item.href} className={styles.mobileGroup} open={path.startsWith(item.href)}>
        <summary>{item.label}<ChevronDown size={16} aria-hidden="true"/></summary>
        <ul className={styles.subnavigation}>{item.items.map(subitem => <li key={subitem.href}><Link href={subitem.href}
          aria-current={!subitem.href.includes('#') && path === subitem.href ? 'page' : undefined}>{subitem.label}</Link></li>)}</ul>
      </details> : <Link key={item.href} href={item.href} aria-current={path === item.href ? 'page' : undefined}>{item.label}</Link>)}
      <Link href="/contact" aria-current={path === '/contact' ? 'page' : undefined}>Contact us</Link>
    </nav>
  </header>;
}
