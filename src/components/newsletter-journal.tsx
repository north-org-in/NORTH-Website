import Link from 'next/link';
import { BookOpen, Mail } from 'lucide-react';
import { Container } from './layout';
import type { NewsletterIssue } from '@/types/content';
import styles from './newsletter-journal.module.css';

export function NewsletterJournal({email,issues,unavailable=false}:{email:string;issues:NewsletterIssue[];unavailable?:boolean}) {
  const newsletterRequest = `mailto:${email}?subject=${encodeURIComponent('NORTH Journal newsletter request')}&body=${encodeURIComponent('Hello NORTH,\n\nPlease let me know when NORTH Journal newsletter editions are available. I would like to receive updates.\n\nThank you.')}`;
  return <section className={styles.section} aria-labelledby="north-journal-title">
    <Container>
      <div className={styles.layout}>
        <div className={styles.editorial}>
          <p className={styles.eyebrow}>The NORTH newsletter</p>
          <h2 id="north-journal-title">NORTH <span>Journal</span></h2>
          <p className={styles.intro}>Research. Perspectives.<br/>A healthier tomorrow.</p>
          <p className={styles.description}>Stay connected with NORTH’s scientific direction, community initiatives and institutional updates.</p>
          <div className={styles.topics} aria-label="Newsletter topics"><span>Research insights</span><span>Community stories</span><span>News & ideas</span></div>
          <Link className="text-link" href="/newsletters">Browse newsletter editions</Link>
        </div>
        <div className={styles.subscribe}>
          <BookOpen size={35} strokeWidth={1.4} aria-hidden="true" />
          <h3>Keep in the conversation.</h3>
          <p>Interested in future editions of NORTH Journal? Request newsletter updates from our office.</p>
          <a className={styles.request} href={newsletterRequest}><Mail size={18} aria-hidden="true" />Request newsletter updates</a>
          <p className={styles.help}>Opens your email app with a request to {email}. Send the email to let us know you’re interested.</p>
        </div>
      </div>
      {unavailable?<p role="status">Newsletter editions are temporarily unavailable. Please try again shortly.</p>:issues.length>0&&<div className="programme-grid" style={{marginTop:36}}>{issues.map(issue=><article className="programme-card" key={issue.slug}><p className="eyebrow"><time dateTime={issue.issueDate}>{issue.issueDate}</time></p><h3><Link href={`/newsletters/${issue.slug}`}>{issue.title}</Link></h3><p>{issue.summary}</p><Link className="text-link" href={`/newsletters/${issue.slug}`}>Read edition</Link></article>)}</div>}
    </Container>
  </section>;
}
