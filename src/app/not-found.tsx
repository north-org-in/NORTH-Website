import Link from 'next/link';
import { Section } from '@/components/layout';
export default function NotFound(){return <Section><div className="empty-state"><p className="eyebrow">Page not found</p><h1>Let’s find your way.</h1><p>This page may have moved or is not available.</p><Link className="button button-primary" href="/">Return to NORTH</Link></div></Section>}
