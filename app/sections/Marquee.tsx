'use client';

import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import { MARQUEE_IMAGES } from '../data/content';
import { marqueeOffset, marqueeTravel, wrapOffset } from '../lib/motion-math';

/** How fast the rows drift on their own, in px per second. Scrolling adds to it. */
const DRIFT = 40;

const half = Math.ceil(MARQUEE_IMAGES.length / 2);
const ROWS = [MARQUEE_IMAGES.slice(0, half), MARQUEE_IMAGES.slice(half)];

export default function Marquee() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    // With reduced motion the stylesheet lays the tiles out as a still grid instead.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let onScreen = false;
    let hovered = false;
    let focused = false;
    let sectionTop = 0;
    let spans: number[] = [];

    const measure = () => {
      sectionTop = section.getBoundingClientRect().top + window.scrollY;
      // One repeat of a row: the distance from a tile to its copy in the next set.
      spans = rowRefs.current.map((row, r) => {
        const tiles = row?.children;
        const count = ROWS[r].length;
        if (!tiles || tiles.length <= count) return 0;
        return (tiles[count] as HTMLElement).offsetLeft - (tiles[0] as HTMLElement).offsetLeft;
      });
    };

    const frame = (time: number) => {
      raf = 0;
      // While the pointer rests on a tile the drift waits, so links are easy to hit.
      if (!hovered && !focused) elapsed += Math.min(time - last, 100);
      last = time;
      const travel = marqueeTravel(marqueeOffset(window.scrollY, sectionTop, window.innerHeight), elapsed, DRIFT);
      rowRefs.current.forEach((row, r) => {
        const span = spans[r];
        if (!row || !span) return;
        // Row one runs right, row two runs left. Shifting by one span keeps tiles on both sides.
        const x = wrapOffset(r === 0 ? travel : -travel, span) - span;
        row.style.setProperty('--x', `${x}px`);
      });
      schedule();
    };
    const schedule = () => {
      if (raf || !onScreen || document.hidden) return;
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      schedule();
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const sight = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) {
          measure();
          start();
        } else {
          stop();
        }
      },
      { rootMargin: '200px 0px' },
    );
    sight.observe(section);
    const sizer = new ResizeObserver(measure);
    sizer.observe(section);

    section.addEventListener('pointerenter', onEnter);
    section.addEventListener('pointerleave', onLeave);
    section.addEventListener('focusin', onFocusIn);
    section.addEventListener('focusout', onFocusOut);
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      sight.disconnect();
      sizer.disconnect();
      section.removeEventListener('pointerenter', onEnter);
      section.removeEventListener('pointerleave', onLeave);
      section.removeEventListener('focusin', onFocusIn);
      section.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('resize', measure);
      document.removeEventListener('visibilitychange', onVisibility);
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
            row.map((project) => {
              // The row is shown three times to loop; only the middle copy is announced and tabbable.
              const real = copy === 1;
              const picture = (
                <>
                  <Image
                    src={project.src}
                    alt=""
                    width={420}
                    height={270}
                    loading="lazy"
                    className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-105 group-focus-visible:scale-105"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 text-sm font-medium uppercase tracking-wider text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="truncate">{project.title}</span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                  </span>
                </>
              );
              const shared = 'marquee-tile group relative block overflow-hidden rounded-2xl';
              return project.href ? (
                <a
                  key={`${copy}-${project.src}`}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-hidden={real ? undefined : true}
                  tabIndex={real ? undefined : -1}
                  className={shared}
                >
                  {picture}
                </a>
              ) : (
                <div key={`${copy}-${project.src}`} aria-hidden={real ? undefined : true} className={shared}>
                  {picture}
                </div>
              );
            }),
          )}
        </div>
      ))}
    </section>
  );
}
