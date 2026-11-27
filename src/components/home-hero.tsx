'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, ShieldCheck } from 'lucide-react';
import { heroSlides, HERO_SLIDE_INTERVAL_MS } from '@/content/hero-slides';

function subscribePlaybackEnvironment(notify: () => void) {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', notify);
  document.addEventListener('visibilitychange', notify);
  return () => {
    media.removeEventListener('change', notify);
    document.removeEventListener('visibilitychange', notify);
  };
}
const getPlaybackEnvironment = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && document.visibilityState === 'visible';
const getServerPlaybackEnvironment = () => false;

export function HomeHero() {
  const [position, setPosition] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [loaded, setLoaded] = useState<string[]>([]);
  const pointerStart = useRef<{x:number;y:number} | null>(null);
  const canPlay = useSyncExternalStore(subscribePlaybackEnvironment, getPlaybackEnvironment, getServerPlaybackEnvironment);
  const active = position % heroSlides.length;
  const ready = loaded.length === heroSlides.length;
  const running = playing && canPlay && ready && !hovered;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setAnimate(true);
      setPosition(current => current >= heroSlides.length ? 1 : current + 1);
    }, HERO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  function select(index: number) {
    setPlaying(false);
    setAnimate(true);
    setPosition((index + heroSlides.length) % heroSlides.length);
  }

  return <section className="hero-carousel" aria-label="NORTH research imagery" aria-roledescription="carousel"
    data-active-slide={active + 1} data-autoplay={running ? 'playing' : 'paused'}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={event => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-playback-toggle]')) setPlaying(false);
    }}
    onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); select(active + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); select(active - 1); }
    }}
    onPointerDown={event => {
      if (event.pointerType === 'touch') pointerStart.current = {x:event.clientX,y:event.clientY};
    }}
    onPointerUp={event => {
      const start = pointerStart.current;
      pointerStart.current = null;
      if (!start || event.pointerType !== 'touch') return;
      const deltaX = event.clientX - start.x, deltaY = event.clientY - start.y;
      if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) select(active + (deltaX < 0 ? 1 : -1));
    }} onPointerCancel={() => { pointerStart.current = null; }}>
    <div className="hero-carousel-stage">
      <div className={`hero-slide-track${animate ? '' : ' hero-slide-instant'}`} aria-hidden="true"
        style={{transform:`translate3d(-${position * 100}%,0,0)`}}
        onTransitionEnd={event => {
          if (event.target === event.currentTarget && event.propertyName === 'transform' && position === heroSlides.length) {
            setAnimate(false);
            setPosition(0);
          }
        }}>
        {[...heroSlides, heroSlides[0]].map((slide, index) => <div className="hero-background-slide" key={`${slide.src}-${index}`}>
          <Image src={slide.src} alt="" fill sizes="100vw" priority={index === 0} loading={index === 0 ? undefined : 'eager'}
            style={{objectPosition:slide.position}} onLoad={() => {
              setLoaded(current => current.includes(slide.src) ? current : [...current, slide.src]);
            }}/>
        </div>)}
      </div>
      <div className="hero-carousel-shade" aria-hidden="true"/>
      <div className="container hero-carousel-content">
        <div className="hero-carousel-copy">
          <p className="eyebrow"><span className="eyebrow-rule"/>Research. Therapeutics. Health.</p>
          <h1>Advancing research.<br/>Improving<br/><span>human health.</span></h1>
          <p className="hero-carousel-description">A shared purpose. A scientific approach. NORTH is being established to advance medical knowledge and support better health for individuals and communities.</p>
          <div className="actions">
            <Link href="/research" className="button hero-primary-action">Explore our research</Link>
            <Link href="/about" className="button hero-secondary-action">Discover NORTH</Link>
          </div>
          <p className="hero-carousel-note"><ShieldCheck size={17} aria-hidden="true"/>Not-for-profit in purpose. Research at heart.</p>
        </div>
      </div>
      <div className="hero-carousel-bottom">
        <p>Photo: <a href={heroSlides[active].creditUrl} target="_blank" rel="noopener noreferrer">{heroSlides[active].photographer} / Unsplash</a><br/>Stock photography · not NORTH facilities</p>
        <button className="hero-playback" data-playback-toggle aria-label={playing ? 'Pause image slideshow' : 'Play image slideshow'}
          aria-pressed={!playing} disabled={!canPlay || !ready} onClick={() => setPlaying(current => !current)}>
          {playing ? <Pause size={16}/> : <Play size={16}/>}<span>{playing ? 'Pause' : 'Play'}</span>
        </button>
      </div>
    </div>
    <div className="hero-carousel-controls" role="group" aria-label="Slideshow controls">
      <button className="hero-direction" aria-label="Previous research image" onClick={() => select(active - 1)}><ChevronLeft size={18}/></button>
      <div className="hero-pagination" role="group" aria-label="Choose a research image">
        {heroSlides.map((slide, index) => <button key={slide.src} className="hero-dot" aria-label={`Show image ${index + 1}: ${slide.title}`}
          aria-current={active === index ? 'true' : undefined} onClick={() => select(index)}><span/></button>)}
      </div>
      <button className="hero-direction" aria-label="Next research image" onClick={() => select(active + 1)}><ChevronRight size={18}/></button>
      <span className="sr-only" aria-live={running ? 'off' : 'polite'}>{active + 1} of {heroSlides.length}: {heroSlides[active].description}</span>
    </div>
  </section>;
}
