'use client';

import { useEffect, useRef } from 'react';
import styles from './KineticType.module.css';

/**
 * Each row: its words, and which one is drawn a touch brighter. Every row is
 * long (30+ letters) so that one copy is always wider than the screen, which is
 * what lets two copies loop without a gap.
 */
const ROWS: { words: string[]; lit: number }[] = [
  { words: ['Frontend', 'React', 'Next.js', 'UI/UX', 'Design', 'Developer'], lit: 0 },
  { words: ['Developer', 'TypeScript', 'Interfaces', 'Motion', 'Ron'], lit: 4 },
  { words: ['Design', 'UI/UX', 'Frontend', 'Tailwind', 'React', 'Pixels'], lit: 2 },
  { words: ['Next.js', 'Developer', 'Layout', 'Design', 'Frontend'], lit: 0 },
  { words: ['React', 'Interfaces', 'UI/UX', 'TypeScript', 'Motion'], lit: 3 },
  { words: ['Frontend', 'Developer', 'Next.js', 'Design', 'React'], lit: 1 },
  { words: ['UI/UX', 'Tailwind', 'Pixels', 'Frontend', 'Layout', 'Ron'], lit: 3 },
  { words: ['TypeScript', 'React', 'Developer', 'Motion', 'Design'], lit: 1 },
  { words: ['Design', 'Next.js', 'Interfaces', 'Frontend', 'UI/UX'], lit: 2 },
  { words: ['Developer', 'React', 'Tailwind', 'Layout', 'Next.js'], lit: 4 },
];

/** Two identical copies; the track slides by exactly one of them. */
const COPIES = [0, 1];

export default function KineticType() {
  const rootRef = useRef<HTMLDivElement>(null);

  // Hold the animations while the section is off screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const sight = new IntersectionObserver(
      ([entry]) => {
        root.dataset.paused = entry.isIntersecting ? 'false' : 'true';
      },
      { rootMargin: '150px 0px' },
    );
    sight.observe(root);
    return () => sight.disconnect();
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className={styles.root}>
      <div className={styles.stack}>
        {ROWS.map((row, r) => (
          <div key={r} className={styles.row}>
            <div className={styles.track}>
              {COPIES.map((copy) => (
                <div key={copy} className={styles.group}>
                  {row.words.map((word, w) => (
                    <span key={w} className={styles.item}>
                      <span className={w === row.lit ? `${styles.word} ${styles.lit}` : styles.word}>{word}</span>
                      <span className={styles.mark} />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
