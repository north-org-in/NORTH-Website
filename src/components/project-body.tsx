import { PortableText, type PortableTextBlock, type PortableTextComponents } from '@portabletext/react';
import { safeProjectLink } from '@/lib/content/research-projects';
import styles from './project-body.module.css';

const components: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => {
      const href = safeProjectLink(value?.href);
      return href ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <>{children}</>;
    },
  },
};

export function ProjectBody({ body }: { body: PortableTextBlock[] }) {
  return <div className={styles.content}><PortableText value={body} components={components} /></div>;
}
