'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';

type Tag = 'div' | 'section' | 'nav' | 'li' | 'p' | 'h1' | 'h2' | 'span';

// One motion component per tag, created once, so React never sees a new
// component type between renders.
const MOTION = {
  div: motion.create('div'),
  section: motion.create('section'),
  nav: motion.create('nav'),
  li: motion.create('li'),
  p: motion.create('p'),
  h1: motion.create('h1'),
  h2: motion.create('h2'),
  span: motion.create('span'),
} as const;

interface FadeInProps {
  as?: Tag;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  'aria-hidden'?: boolean;
  'aria-label'?: string;
}

export default function FadeIn({ as = 'div', delay = 0, duration = 0.7, x = 0, y = 30, children, ...rest }: FadeInProps) {
  const reduced = useReducedMotion();
  const Component = MOTION[as];
  return (
    <Component
      initial={reduced ? false : { opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ delay, duration, ease: [0.25, 0.1, 0.25, 1] }}
      {...rest}
    >
      {children}
    </Component>
  );
}
