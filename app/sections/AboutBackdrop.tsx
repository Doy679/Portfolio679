'use client';

import { useEffect, useRef } from 'react';

/**
 * The About section's background: soft studio light from above, a fine line
 * grid that brightens around the mouse, and a little film grain. Decorative only.
 */
export default function AboutBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = ref.current;
    const section = backdrop?.parentElement;
    if (!backdrop || !section) return;

    // The light only breathes while the section is on screen.
    const sight = new IntersectionObserver(([entry]) => {
      backdrop.toggleAttribute('data-visible', entry.isIntersecting);
    });
    sight.observe(section);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => sight.disconnect();
    }

    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      const rect = backdrop.getBoundingClientRect();
      backdrop.style.setProperty('--mx', `${x - rect.left}px`);
      backdrop.style.setProperty('--my', `${y - rect.top}px`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      backdrop.setAttribute('data-pointer', '');
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => backdrop.removeAttribute('data-pointer');

    section.addEventListener('pointermove', onMove);
    section.addEventListener('pointerleave', onLeave);
    return () => {
      sight.disconnect();
      if (raf) cancelAnimationFrame(raf);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="about-backdrop">
      <div className="about-light" />
      <div className="about-grid" />
      <div className="about-glow" />
      <div className="about-grid about-grid-lit" />
      <div className="about-grain" />
      <div className="about-edges" />
    </div>
  );
}
