'use client';

import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import { MARQUEE_IMAGES } from '../data/content';
import { marqueeOffset } from '../lib/motion-math';

const half = Math.ceil(MARQUEE_IMAGES.length / 2);
const ROWS = [MARQUEE_IMAGES.slice(0, half), MARQUEE_IMAGES.slice(half)];

export default function Marquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let listening = false;
    let sectionTop = 0;

    const measure = () => {
      sectionTop = section.getBoundingClientRect().top + window.scrollY;
    };
    const apply = () => {
      raf = 0;
      const x = marqueeOffset(window.scrollY, sectionTop, window.innerHeight) - 200;
      rowRefs.current[0]?.style.setProperty('--x', `${x}px`);
      rowRefs.current[1]?.style.setProperty('--x', `${-x}px`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    // Only follow the scroll while the rows can be seen.
    const sight = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !listening) {
          listening = true;
          measure();
          window.addEventListener('scroll', onScroll, { passive: true });
          onScroll();
        } else if (!entry.isIntersecting && listening) {
          listening = false;
          window.removeEventListener('scroll', onScroll);
        }
      },
      { rootMargin: '200px 0px' },
    );
    sight.observe(section);
    window.addEventListener('resize', onResize);

    return () => {
      sight.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Project gallery"
      className="flex flex-col gap-3 overflow-hidden bg-[#0C0C0C] pb-10 pt-24 sm:pt-32 md:pt-40"
    >
      {ROWS.map((row, r) => (
        <div
          key={r}
          ref={(node) => {
            rowRefs.current[r] = node;
          }}
          className="marquee-row"
          style={{ '--n': row.length } as CSSProperties}
        >
          {[0, 1, 2].flatMap((copy) =>
            row.map((image) => (
              <Image
                key={`${copy}-${image.src}`}
                src={image.src}
                alt={copy === 1 ? image.alt : ''}
                aria-hidden={copy === 1 ? undefined : true}
                width={420}
                height={270}
                loading="lazy"
                className="marquee-tile rounded-2xl object-cover"
              />
            )),
          )}
        </div>
      ))}
    </section>
  );
}
