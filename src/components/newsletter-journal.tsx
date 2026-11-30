import Link from 'next/link';
import { BookOpen, Mail } from 'lucide-react';
import { Container } from './layout';
import { institution } from '@/content/institution';
import styles from './newsletter-journal.module.css';

const newsletterRequest = `mailto:${institution.email}?subject=${encodeURIComponent('NORTH Journal newsletter request')}&body=${encodeURIComponent('Hello NORTH,\n\nPlease let me know when NORTH Journal newsletter editions are available. I would like to receive updates.\n\nThank you.')}`;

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
          <Link className="text-link" href="/news">Browse news & insights</Link>
        </div>
        <div className={styles.subscribe}>
          <BookOpen size={35} strokeWidth={1.4} aria-hidden="true" />
          <h3>Keep in the conversation.</h3>
          <p>Interested in future editions of NORTH Journal? Request newsletter updates from our office.</p>
          <a className={styles.request} href={newsletterRequest}><Mail size={18} aria-hidden="true" />Request newsletter updates</a>
          <p className={styles.help}>Opens your email app with a request to {institution.email}. Send the email to let us know you’re interested.</p>
        </div>
      </div>
    </Container>
  </section>;
}
