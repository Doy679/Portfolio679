'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

/** Fades its content up into place the first time it scrolls into view. */
export default function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  /** Seconds to wait, for staggering neighbours. */
  delay?: number;
  as?: 'div' | 'li' | 'article';
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        node.setAttribute('data-in', '');
        sight.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    sight.observe(node);
    return () => sight.disconnect();
  }, []);

  return (
    <Tag
      // One ref type serves the three possible tags.
      ref={ref as never}
      className={`ed-reveal ${className}`}
      style={delay ? ({ '--d': `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
