'use client';

import { useEffect, useRef } from 'react';
import { scrollProgress } from '../lib/shell-math';

/** A slim line that fills as the page is read. It only ever changes one CSS variable. */
export default function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const page = document.documentElement;
      bar.style.setProperty('--p', scrollProgress(window.scrollY, page.scrollHeight, window.innerHeight).toFixed(4));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    // Images and fonts arriving change the page height without a scroll or resize.
    const sizes = new ResizeObserver(queue);
    sizes.observe(document.body);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      sizes.disconnect();
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="ed-progress" />;
}
