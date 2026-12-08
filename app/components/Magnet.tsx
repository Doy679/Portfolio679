'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface MagnetProps {
  children: ReactNode;
  /** How far outside the element, in px, the pull starts. */
  padding?: number;
  /** Larger is a weaker pull. */
  strength?: number;
  className?: string;
}

/** Pulls its children toward a nearby mouse cursor. */
export default function Magnet({ children, padding = 70, strength = 3, className = '' }: MagnetProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

    let active = false;
    let raf = 0;
    let lastX = 0;
    let lastY = 0;

    const apply = () => {
      raf = 0;
      const rect = outer.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const near =
        Math.abs(lastX - cx) < rect.width / 2 + padding && Math.abs(lastY - cy) < rect.height / 2 + padding;
      if (near) {
        active = true;
        inner.style.transition = 'transform 0.3s ease-out';
        inner.style.transform = `translate3d(${(lastX - cx) / strength}px, ${(lastY - cy) / strength}px, 0)`;
      } else if (active) {
        active = false;
        inner.style.transition = 'transform 0.6s ease-in-out';
        inner.style.transform = 'translate3d(0, 0, 0)';
      }
    };
    const onMove = (event: MouseEvent) => {
      lastX = event.clientX;
      lastY = event.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (raf) cancelAnimationFrame(raf);
      inner.style.transform = '';
      inner.style.transition = '';
    };
  }, [padding, strength]);

  return (
    <div ref={outerRef} className={`inline-block ${className}`}>
      <div ref={innerRef} style={{ willChange: 'transform' }}>
        {children}
      </div>
    </div>
  );
}
