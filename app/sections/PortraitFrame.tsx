'use client';

import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import { PROFILE } from '../data/profile';
import { tilt } from '../lib/shell-math';

/**
 * The portrait in its studio frame. The photo, the corner marks and the
 * backdrop light each shift a little with the mouse, at different depths.
 */
export default function PortraitFrame() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const studio = ref.current;
    const area = studio?.closest('section');
    if (!studio || !area) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      const lean = tilt(x, y, studio.getBoundingClientRect());
      studio.style.setProperty('--tx', lean.x.toFixed(3));
      studio.style.setProperty('--ty', lean.y.toFixed(3));
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      studio.style.setProperty('--tx', '0');
      studio.style.setProperty('--ty', '0');
    };

    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerleave', onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="ed-studio relative">
      <div aria-hidden="true" className="ed-marks pointer-events-none absolute -inset-2.5 z-10">
        <span className="ed-mark left-0 top-0" style={{ '--sides': '1px 0 0 1px' } as CSSProperties} />
        <span className="ed-mark right-0 top-0" style={{ '--sides': '1px 1px 0 0' } as CSSProperties} />
        <span className="ed-mark bottom-0 left-0" style={{ '--sides': '0 0 1px 1px' } as CSSProperties} />
        <span className="ed-mark bottom-0 right-0" style={{ '--sides': '0 1px 1px 0' } as CSSProperties} />
      </div>

      <div className="border border-line">
        <div className="ed-frame relative aspect-[4/5]">
          {/* A little larger than the frame, so the mouse parallax never shows an edge. */}
          <div className="ed-photo absolute bottom-0 left-1/2 aspect-[0.8427] h-[106%]">
            <Image
              src="/portrait.webp"
              alt={`${PROFILE.name}, portrait`}
              fill
              priority
              sizes="(min-width: 1280px) 440px, (min-width: 640px) 420px, 96vw"
              className="object-cover object-top"
            />
          </div>
          <div aria-hidden="true" className="ed-sweep pointer-events-none absolute inset-0" />
        </div>

        <div aria-hidden="true" className="ed-hairline h-px" />
        <p className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-dim min-[380px]:px-4 min-[380px]:tracking-[0.2em] sm:text-[11px]">
          <span className="whitespace-nowrap">Fig. 01 — Portrait</span>
          <span className="truncate">Cebu, PH</span>
        </p>

        <dl className="grid grid-cols-2 divide-x divide-line">
          {PROFILE.stats.map((stat) => (
            <div
              key={stat.value}
              className="flex flex-col-reverse justify-end gap-1.5 px-3 py-4 min-[380px]:px-4 sm:px-5 sm:py-5"
            >
              <dt className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-dim sm:text-[11px]">
                {stat.lines.map((line) => (
                  <span key={line} className="block">
                    {line}{' '}
                  </span>
                ))}
              </dt>
              <dd className="text-4xl font-semibold leading-none tracking-tight text-mist tabular-nums sm:text-5xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
