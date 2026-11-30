import type { CSSProperties } from 'react';
import type { Programme } from '@/types/content';
import { ProgrammeCard } from './cards';
import styles from './programme-stack.module.css';

export function ProgrammeStack({ programmes }: { programmes: Programme[] }) {
  return <ol className={styles.stack} aria-label="Proposed programmes">
    {programmes.map((programme, index) => <li key={programme.slug} className={styles.card}
      style={{ '--stack-index': index } as CSSProperties}>
      <ProgrammeCard programme={programme} />
    </li>)}
  </ol>;
}
