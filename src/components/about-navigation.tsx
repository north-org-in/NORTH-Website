import Link from 'next/link';
import { navigation } from '@/content/navigation';
import styles from './about-navigation.module.css';

export function AboutNavigation({ current }: { current: string }) {
  const items = navigation.find(item => item.menu === 'about')?.items ?? [];
  return <nav className={styles.navigation} aria-label="About sections">
    <div className="container"><ul className={styles.links}>
      {items.filter(item => item.href.startsWith('/about')).map(item => <li key={item.href}>
        <Link href={item.href} aria-current={current === item.href ? 'page' : undefined}>{item.label}</Link>
      </li>)}
    </ul></div>
  </nav>;
}
