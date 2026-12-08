'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { FRAME_SOURCES, createBrain, type FrameId } from './brain';
import { portraitBus } from './bus';
import { writeTargets } from './pose';
import { BLEED, createRenderer } from './renderer';
import { advance, createSheet, impulse } from './sheet';

const MAX_DPR = 2;
const BREATH_SECONDS = 4.2;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return reduced;
}

export default function LivingPortrait({ alt, className = '' }: { alt: string; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    // Under reduced motion the plain photo stays, and nothing below runs.
    if (!box || !canvas || reducedMotion) return;

    const sheet = createSheet();
    const renderer = createRenderer(canvas, sheet, BLEED);
    if (!renderer) return;
    const brain = createBrain({ now: performance.now() });

    let disposed = false;
    let raf = 0;
    let last = 0;
    let onScreen = true;
    let dragging: number | null = null;
    let rect = box.getBoundingClientRect();
    let rectStale = false;

    const currentRect = () => {
      if (rectStale) {
        rect = box.getBoundingClientRect();
        rectStale = false;
      }
      return rect;
    };
    const toBox = (clientX: number, clientY: number): [number, number] => {
      const r = currentRect();
      return [(clientX - r.left) / r.width, (clientY - r.top) / r.height];
    };

    const frame = (time: number) => {
      raf = 0;
      if (disposed) return;
      const dt = (time - last) / 1000;
      last = time;
      const next = brain.update(time);
      const breath = Math.sin((time / 1000) * ((Math.PI * 2) / BREATH_SECONDS));
      writeTargets(sheet, next.pose, next.grab, breath);
      for (const kick of next.impulses) impulse(sheet, kick.x, kick.y, kick.radius, kick.vx, kick.vy);
      advance(sheet, dt);
      renderer.draw(sheet, next.prevFrame, next.frame, next.fade);
      schedule();
    };
    const schedule = () => {
      if (disposed || raf || !onScreen || document.hidden) return;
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

    const fit = () => {
      rectStale = true;
      const r = currentRect();
      const grow = 1 + BLEED * 2;
      renderer.resize(r.width * grow, r.height * grow, Math.min(window.devicePixelRatio || 1, MAX_DPR));
    };
    fit();

    const images: HTMLImageElement[] = [];
    for (const [id, src] of Object.entries(FRAME_SOURCES) as [FrameId, string | null][]) {
      if (!src) continue;
      const image = new window.Image();
      image.decoding = 'async';
      image.onload = () => {
        if (disposed) return;
        renderer.setFrame(id, image);
        if (id === 'base') {
          renderer.draw(sheet, 'base', 'base', 1);
          setLive(true);
          start();
        }
      };
      image.src = src;
      images.push(image);
    }

    const onPointerMove = (event: PointerEvent) => {
      const [x, y] = toBox(event.clientX, event.clientY);
      const now = performance.now();
      if (dragging === event.pointerId) brain.pointerDrag(x, y, now);
      else if (event.pointerType === 'mouse') brain.pointerMove(x, y, now);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      // The box may have moved since it was last measured (its entrance animation, for one).
      rectStale = true;
      const [x, y] = toBox(event.clientX, event.clientY);
      dragging = event.pointerId;
      brain.pointerDown(x, y, performance.now());
      box.style.cursor = 'grabbing';
      try {
        box.setPointerCapture(event.pointerId);
      } catch {
        // Capture is a nicety; window listeners still see the drag.
      }
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (dragging !== event.pointerId) return;
      dragging = null;
      // A cancel means the browser took over, usually to scroll: that is not a tap.
      if (event.type === 'pointercancel') brain.pointerCancel(performance.now());
      else brain.pointerUp(performance.now());
      box.style.cursor = '';
    };
    const onMouseLeave = () => brain.pointerLeave(performance.now());
    const onScroll = () => {
      rectStale = true;
      brain.setScroll(clamp(window.scrollY / Math.max(1, window.innerHeight), 0, 1));
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      disposed = true;
      setLive(false);
    };

    const offBus = portraitBus.on((signal) => {
      const r = currentRect();
      const dx = (signal.x - (r.left + r.width / 2)) / r.width;
      const dy = (signal.y - (r.top + r.height * 0.36)) / r.height;
      brain.setContact(signal.mode, clamp(dx, -1, 1), clamp(dy, -1, 1), performance.now());
    });

    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });
    sight.observe(box);
    const sizer = new ResizeObserver(fit);
    sizer.observe(box);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', onVisibility);
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    box.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('webglcontextlost', onContextLost);
    onScroll();

    return () => {
      disposed = true;
      stop();
      for (const image of images) image.onload = null;
      offBus();
      sight.disconnect();
      sizer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', fit);
      document.removeEventListener('visibilitychange', onVisibility);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      box.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      box.style.cursor = '';
      renderer.dispose();
      setLive(false);
    };
  }, [reducedMotion]);

  const spread = `${BLEED * 100}%`;

  return (
    <div
      ref={boxRef}
      className={`relative select-none ${live ? 'cursor-grab' : ''} ${className}`}
      style={{ aspectRatio: '1200 / 1424', touchAction: 'pan-y pinch-zoom' }}
    >
      {/* The plain photo: shown until WebGL has drawn, and kept when it cannot. */}
      <Image
        src={FRAME_SOURCES.base ?? '/portrait.webp'}
        alt={alt}
        fill
        priority
        draggable={false}
        sizes="(min-width: 1024px) 46vw, (min-width: 768px) 600px, (min-width: 640px) 500px, 92vw"
        className="object-contain"
        style={{
          opacity: live ? 0 : 1,
          WebkitMaskImage: 'linear-gradient(to bottom, #000 86%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, #000 86%, transparent 100%)',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: `-${spread}`,
          top: `-${spread}`,
          width: `${100 + BLEED * 200}%`,
          height: `${100 + BLEED * 200}%`,
          opacity: live ? 1 : 0,
        }}
      />
    </div>
  );
}
