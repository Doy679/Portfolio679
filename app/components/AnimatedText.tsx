'use client';

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useMemo, useRef, type CSSProperties } from 'react';

function Char({ char, progress, from, to }: { char: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, [from, to], [0.2, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

/** Reveals a paragraph one character at a time as it scrolls through the viewport. */
export default function AnimatedText({ text, className, style }: { text: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });

  // Words stay whole so a line never breaks in the middle of one.
  const words = useMemo(() => {
    const total = text.length;
    let index = 0;
    return text.split(' ').map((word) => {
      const chars = [...word].map((char) => {
        const at = index++;
        return { char, from: at / total, to: (at + 1) / total };
      });
      index++; // the space
      return chars;
    });
  }, [text]);

  if (reduced) {
    return (
      <p ref={ref} className={className} style={style}>
        {text}
      </p>
    );
  }

  return (
    <p ref={ref} className={className} style={style}>
      {/* Screen readers get the sentence once; the animated letters are decoration. */}
      <span className="sr-only">{text}</span>
      {words.map((chars, w) => (
        <span key={w} aria-hidden="true">
          <span className="inline-block whitespace-nowrap">
            {chars.map((c, i) => (
              <Char key={i} char={c.char} progress={scrollYProgress} from={c.from} to={c.to} />
            ))}
          </span>
          {w < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}
