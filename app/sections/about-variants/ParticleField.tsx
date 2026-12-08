'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './ParticleField.module.css';

const MAX_DPR = 2;
/** Backing-store budget: very tall or very wide sections drop resolution before they drop frames. */
const MAX_PIXELS = 6_000_000;
/** One particle per this many CSS pixels of section area. */
const AREA_PER_PARTICLE = 7000;
const MIN_PARTICLES = 36;
const MAX_PARTICLES = 280;
const MAX_PARTICLES_TOUCH = 110;
/** Longest step the simulation will take, so a tab coming back does not make anything jump. */
const MAX_STEP = 1 / 30;
const WRAP_MARGIN = 24;

const COLOUR = '#D7E2EA';
/** How far from the cursor particles react, and how close two must be to be linked. */
const REACH = 190;
const LINK = 92;
const MAX_LINKED = 44;
const PUSH = 150;
const SWIRL = 120;
const SPRING = 3.2;
const DAMPING = 2.8;

type Particle = {
  /** Resting position, which drifts on its own. */
  x: number;
  y: number;
  /** Offset from the resting position caused by the cursor, and its velocity. */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  /** 0 is far away (small, faint, slow), 1 is close. */
  depth: number;
  radius: number;
  alpha: number;
  bright: boolean;
  driftX: number;
  driftY: number;
  wobbleRate: number;
  wobblePhase: number;
  wobbleSize: number;
  twinkleRate: number;
  twinklePhase: number;
};

type Linked = { x: number; y: number; weight: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (lo: number, hi: number, v: number) => {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Only ever called from inside an effect, never during render. */
function createParticle(width: number, height: number): Particle {
  const depth = Math.pow(Math.random(), 1.7);
  const bright = Math.random() < 0.07;
  const speed = 2.5 + depth * 7.5;
  // A shared heading (up and to the right, like dust rising in warm light) with a wide spread.
  const angle = -0.55 + (Math.random() - 0.5) * 2.4;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    depth,
    radius: (0.45 + depth * 1.3) * (bright ? 1.25 : 1),
    alpha: bright ? Math.min(0.85, 0.42 + depth * 0.4) : 0.1 + depth * 0.36,
    bright,
    driftX: Math.cos(angle) * speed,
    driftY: Math.sin(angle) * speed,
    wobbleRate: 0.12 + Math.random() * 0.22,
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSize: 2 + Math.random() * 5,
    twinkleRate: 0.25 + Math.random() * 0.6,
    twinklePhase: Math.random() * Math.PI * 2,
  };
}

/**
 * How visible a particle is at a given spot, 0 to 1. Density falls away toward
 * the left and right edges and is held low behind the centre text column, so
 * the paragraph and buttons stay easy to read.
 */
function visibility(x: number, y: number, width: number, height: number): number {
  const nx = x / width;
  const edge = 0.3 + 0.7 * smoothstep(0, 0.16, Math.min(nx, 1 - nx));
  const rx = Math.min(400, width * 0.62);
  const ry = Math.min(340, height * 0.34);
  const dx = (x - width / 2) / rx;
  const dy = (y - height / 2) / ry;
  const centre = 0.22 + 0.78 * smoothstep(0.6, 1.3, Math.sqrt(dx * dx + dy * dy));
  return edge * centre;
}

export default function ParticleField() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Only a trigger to set the effect up again; the effect reads the real value itself.
  const [motionKey, setMotionKey] = useState(0);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const bump = () => setMotionKey((key) => key + 1);
    query.addEventListener('change', bump);
    return () => query.removeEventListener('change', bump);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const section = root?.parentElement;
    if (!root || !canvas || !section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const particles: Particle[] = [];
    const linked: Linked[] = [];
    let width = 0;
    let height = 0;
    let disposed = false;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let onScreen = false;

    // The cursor, in viewport coordinates as reported and in section coordinates once eased.
    let pointerActive = false;
    let clientX = 0;
    let clientY = 0;
    let cursorX = 0;
    let cursorY = 0;
    let cursorPlaced = false;
    /** 0 to 1: eases in when the mouse arrives and out when it leaves. */
    let strength = 0;

    const step = (dt: number) => {
      clock += dt;

      const target = pointerActive ? 1 : 0;
      strength += (target - strength) * (1 - Math.exp(-dt * (pointerActive ? 3.5 : 2)));
      if (pointerActive) {
        const rect = root.getBoundingClientRect();
        const tx = clientX - rect.left;
        const ty = clientY - rect.top;
        if (cursorPlaced) {
          const ease = 1 - Math.exp(-dt * 10);
          cursorX += (tx - cursorX) * ease;
          cursorY += (ty - cursorY) * ease;
        } else {
          cursorX = tx;
          cursorY = ty;
          cursorPlaced = true;
        }
      } else if (strength < 0.005) {
        strength = 0;
        cursorPlaced = false;
      }

      const decay = Math.exp(-DAMPING * dt);
      const spanX = width + WRAP_MARGIN * 2;
      const spanY = height + WRAP_MARGIN * 2;
      for (const p of particles) {
        const wobble = Math.cos(clock * p.wobbleRate + p.wobblePhase) * p.wobbleSize;
        p.x += (p.driftX + wobble * 0.6) * dt;
        p.y += (p.driftY + Math.sin(clock * p.wobbleRate * 0.8 + p.wobblePhase) * p.wobbleSize * 0.6) * dt;
        if (p.x < -WRAP_MARGIN) p.x += spanX;
        else if (p.x > width + WRAP_MARGIN) p.x -= spanX;
        if (p.y < -WRAP_MARGIN) p.y += spanY;
        else if (p.y > height + WRAP_MARGIN) p.y -= spanY;

        let ax = -SPRING * p.ox;
        let ay = -SPRING * p.oy;
        if (strength > 0) {
          const dx = p.x + p.ox - cursorX;
          const dy = p.y + p.oy - cursorY;
          const distSq = dx * dx + dy * dy;
          if (distSq < REACH * REACH && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const near = 1 - dist / REACH;
            // Closer particles respond more, which reads as depth.
            const force = near * near * strength * (0.45 + p.depth * 0.55);
            const ux = dx / dist;
            const uy = dy / dist;
            ax += (ux * PUSH - uy * SWIRL) * force;
            ay += (uy * PUSH + ux * SWIRL) * force;
          }
        }
        p.vx = (p.vx + ax * dt) * decay;
        p.vy = (p.vy + ay * dt) * decay;
        p.ox += p.vx * dt;
        p.oy += p.vy * dt;
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = COLOUR;
      linked.length = 0;

      for (const p of particles) {
        const x = p.x + p.ox;
        const y = p.y + p.oy;
        const seen = visibility(x, y, width, height);
        let lift = 0;
        if (strength > 0) {
          const dx = x - cursorX;
          const dy = y - cursorY;
          const distSq = dx * dx + dy * dy;
          if (distSq < REACH * REACH) {
            lift = (1 - Math.sqrt(distSq) / REACH) * strength;
            if (linked.length < MAX_LINKED) linked.push({ x, y, weight: lift * (0.4 + 0.6 * seen) });
          }
        }
        const twinkle = 0.84 + 0.16 * Math.sin(clock * p.twinkleRate + p.twinklePhase);
        const alpha = Math.min(1, p.alpha * seen * twinkle * (1 + lift * 0.9));
        if (alpha < 0.012) continue;

        if (p.bright) {
          // A soft halo, as if the speck caught the light.
          ctx.globalAlpha = alpha * 0.13;
          ctx.beginPath();
          ctx.arc(x, y, p.radius * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Thin threads between close neighbours, only around the cursor.
      if (linked.length > 1) {
        ctx.strokeStyle = COLOUR;
        ctx.lineWidth = 0.6;
        for (let i = 0; i < linked.length; i++) {
          const a = linked[i];
          if (!a) continue;
          for (let j = i + 1; j < linked.length; j++) {
            const b = linked[j];
            if (!b) continue;
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const distSq = dx * dx + dy * dy;
            if (distSq >= LINK * LINK) continue;
            const alpha = (1 - Math.sqrt(distSq) / LINK) * Math.sqrt(a.weight * b.weight) * 0.34;
            if (alpha < 0.01) continue;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = (time: number) => {
      raf = 0;
      if (disposed) return;
      const dt = clamp((time - last) / 1000, 0, MAX_STEP);
      last = time;
      step(dt);
      render();
      schedule();
    };
    const schedule = () => {
      if (disposed || reduced || raf || !onScreen || document.hidden || width === 0) return;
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
      const nextWidth = root.clientWidth;
      const nextHeight = root.clientHeight;
      if (nextWidth === 0 || nextHeight === 0) return;

      const budget = Math.sqrt(MAX_PIXELS / (nextWidth * nextHeight));
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, MAX_DPR, budget));
      const pixelWidth = Math.round(nextWidth * dpr);
      const pixelHeight = Math.round(nextHeight * dpr);
      const sameSize = nextWidth === width && nextHeight === height;
      if (sameSize && canvas.width === pixelWidth && canvas.height === pixelHeight) return;

      // Keep the existing dust where it was, proportionally, instead of reshuffling it.
      if (width > 0 && height > 0 && !sameSize) {
        const sx = nextWidth / width;
        const sy = nextHeight / height;
        for (const p of particles) {
          p.x *= sx;
          p.y *= sy;
        }
      }
      width = nextWidth;
      height = nextHeight;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);

      const cap = coarse ? MAX_PARTICLES_TOUCH : MAX_PARTICLES;
      const wanted = Math.round(clamp((width * height) / AREA_PER_PARTICLE, MIN_PARTICLES, cap));
      while (particles.length < wanted) particles.push(createParticle(width, height));
      particles.length = wanted;

      // Resizing clears the canvas, so repaint straight away (this is also the still frame).
      render();
      start();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      clientX = event.clientX;
      clientY = event.clientY;
      pointerActive = true;
    };
    const onPointerLeave = () => {
      pointerActive = false;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry ? entry.isIntersecting : false;
      if (onScreen) start();
      else {
        stop();
        pointerActive = false;
      }
    });
    sight.observe(root);
    const sizer = new ResizeObserver(fit);
    sizer.observe(root);
    // A zoom or a move to another monitor changes the pixel ratio without resizing the box.
    window.addEventListener('resize', fit);
    fit();

    if (!reduced) {
      section.addEventListener('pointermove', onPointerMove, { passive: true });
      section.addEventListener('pointerleave', onPointerLeave);
      section.addEventListener('pointercancel', onPointerLeave);
      document.addEventListener('visibilitychange', onVisibility);
    }

    return () => {
      disposed = true;
      stop();
      sight.disconnect();
      sizer.disconnect();
      window.removeEventListener('resize', fit);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
      section.removeEventListener('pointercancel', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [motionKey]);

  return (
    <div ref={rootRef} aria-hidden="true" className={styles.root}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
