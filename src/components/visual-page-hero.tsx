import Image from 'next/image';
import { getPhotoCredit } from '@/content/stock-photos';
import { Breadcrumbs, Container } from './layout';
import styles from './visual-page-hero.module.css';

type VisualPageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  theme: string;
  about?: boolean;
  imagePosition?: string;
};

/** Shared editorial hero: text stays on white, with an independently cropped image. */
export function VisualPageHero({ eyebrow, title, description, image, imageAlt, theme, about = false, imagePosition = 'center' }: VisualPageHeroProps) {
  const credit = getPhotoCredit(image);
  return <section className={styles.hero}>
    <Container>
      <Breadcrumbs items={about ? [{ label: 'About', href: '/about' }, { label: eyebrow }] : [{ label: eyebrow }]} />
      <div className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span aria-hidden="true" />{eyebrow}</p>
          <h1>{title}</h1>
          <p className={styles.description}>{description}</p>
          <div className={styles.theme}><span aria-hidden="true" />{theme}</div>
        </div>
        <figure className={styles.figure}>
          <div className={styles.imageFrame}>
            <Image src={image} alt={imageAlt} fill priority sizes="(max-width: 800px) 100vw, 48vw" style={{ objectPosition: imagePosition }} />
          </div>
          <figcaption>{credit && <>Photo by <a href={credit.url} target="_blank" rel="noopener noreferrer">{credit.photographer} / Unsplash</a>. </>}Representative stock photography.</figcaption>
        </figure>
      </div>
    </Container>
  </section>;
}
