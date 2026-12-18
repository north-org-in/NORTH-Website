import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { Container } from './layout';
import styles from './newsletter-journal.module.css';

export function NewsletterJournal() {
  return <section className={styles.section} aria-labelledby="north-journal-title">
    <Container>
      <div className={styles.layout}>
        <div className={styles.editorial}>
          <p className={styles.eyebrow}>The NORTH newsletter</p>
          <h2 id="north-journal-title">NORTH <span>Journal</span></h2>
          <p className={styles.intro}>Research. Perspectives.<br/>A healthier tomorrow.</p>
          <p className={styles.description}>Stay connected with NORTH’s scientific direction, community initiatives and institutional updates.</p>
          <div className={styles.topics} aria-label="Newsletter topics"><span>Research insights</span><span>Community stories</span><span>News & ideas</span></div>
        </div>
        <div className={styles.archive}>
          <BookOpen size={35} strokeWidth={1.4} aria-hidden="true" />
          <h3>Keep in the conversation.</h3>
          <p>Explore published editions of NORTH Journal for research insights, community stories and updates from NORTH.</p>
          <Link className={styles.browse} href="/newsletters">Browse Newsletter<ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </Container>
  </section>;
}
