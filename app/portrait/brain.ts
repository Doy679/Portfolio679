// Decides what the portrait is doing. Pure: every method takes the current
// time, so it can be tested without a browser.

import { REST_POSE, type Grab, type Pose } from './pose';

export type StateId =
  | 'idle'
  | 'hover'
  | 'tap'
  | 'grab'
  | 'stretch'
  | 'pull'
  | 'dizzy'
  | 'charmed'
  | 'cheer'
  | 'act';

export type FrameId = 'base' | 'happy' | 'surprised' | 'strained' | 'dizzy' | 'charmed';

/**
 * The image for each expression. Only the base photo exists today. To add an
 * expression, put the image in /public and list its path here: the states
 * below already ask for it, and anything still null falls back to the base.
 * Extra frames must match the base photo's size and framing (1200x1424).
 */
export const FRAME_SOURCES: Record<FrameId, string | null> = {
  base: '/portrait.webp',
  happy: null,
  surprised: null,
  strained: null,
  dizzy: null,
  charmed: null,
};

/** Which expression each state wants. */
export const STATE_FRAMES: Record<StateId, FrameId> = {
  idle: 'base',
  hover: 'happy',
  tap: 'surprised',
  grab: 'surprised',
  stretch: 'strained',
  pull: 'strained',
  dizzy: 'dizzy',
  charmed: 'charmed',
  cheer: 'happy',
  act: 'base',
};

export function resolveFrame(id: FrameId, sources: Record<FrameId, string | null> = FRAME_SOURCES): FrameId {
  return sources[id] ? id : 'base';
}

export const CROSSFADE_MS = 70;
export const STRETCH_AT = 0.12;
export const PULL_AT = 0.26;
/** Kept at the sheet's maxOffset: a larger pull would fold the mesh and leave the canvas. */
export const MAX_PULL = 0.22;
export const IDLE_MIN_MS = 30000;
export const IDLE_MAX_MS = 45000;

const TAP_MAX_MS = 300;
const TAP_MAX_TRAVEL = 0.03;
const TAP_MS = 450;
const RECOIL_MS = 600;
const SHAKE_WINDOW_MS = 900;
const SHAKE_REVERSALS = 4;
/** How far back the pointer must come from its furthest point to count as turning round. */
const SHAKE_MIN_TRAVEL = 0.04;
const DIZZY_MS = 2600;
const CHEER_MS = 500;
const ACT_MS = 2400;
const ACT_KINDS = 4;

export type ContactMode = 'none' | 'hover' | 'press';

export interface Impulse {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
}

export interface BrainFrame {
  state: StateId;
  pose: Pose;
  grab: Grab | null;
  frame: FrameId;
  prevFrame: FrameId;
  /** 0..1 blend from prevFrame to frame. */
  fade: number;
  impulses: Impulse[];
}

export interface Brain {
  pointerMove(nx: number, ny: number, now: number): void;
  pointerLeave(now: number): void;
  pointerDown(nx: number, ny: number, now: number): void;
  pointerDrag(nx: number, ny: number, now: number): void;
  pointerUp(now: number): void;
  /** The browser took the press away (for example to scroll the page): let go with no reaction. */
  pointerCancel(now: number): void;
  setScroll(progress: number): void;
  setContact(mode: ContactMode, dirX: number, dirY: number, now: number): void;
  update(now: number): BrainFrame;
}

export interface BrainOptions {
  now: number;
  random?: () => number;
  reducedMotion?: boolean;
  sources?: Record<FrameId, string | null>;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function createBrain(opts: BrainOptions): Brain {
  const random = opts.random ?? Math.random;
  const sources = opts.sources ?? FRAME_SOURCES;
  const reduced = opts.reducedMotion ?? false;

  let cursor: { x: number; y: number } | null = null;
  let press: { x0: number; y0: number; x: number; y: number; at: number } | null = null;
  let lastDir = 0;
  let extreme = 0;
  let reversals: number[] = [];
  let tapStart = 0;
  let tapUntil = 0;
  let dizzyStart = 0;
  let dizzyUntil = 0;
  let cheerUntil = 0;
  let contact: { mode: ContactMode; x: number; y: number } = { mode: 'none', x: 0, y: 0 };
  let scroll = 0;
  let actStart = 0;
  let actUntil = 0;
  let actKind = 0;
  let nextActAt = opts.now + idleGap();
  let pending: Impulse[] = [];
  let frame: FrameId = 'base';
  let prevFrame: FrameId = 'base';
  let frameAt = -Infinity;

  function idleGap(): number {
    return IDLE_MIN_MS + clamp(random(), 0, 1) * (IDLE_MAX_MS - IDLE_MIN_MS);
  }

  function touched(now: number): void {
    actUntil = 0;
    nextActAt = now + idleGap();
  }

  function dragLength(): number {
    return press ? Math.hypot(press.x - press.x0, press.y - press.y0) : 0;
  }

  function pickState(now: number): StateId {
    if (press) {
      const d = dragLength();
      return d >= PULL_AT ? 'pull' : d >= STRETCH_AT ? 'stretch' : 'grab';
    }
    if (now < dizzyUntil) return 'dizzy';
    if (contact.mode === 'press' || now < cheerUntil) return 'cheer';
    if (contact.mode === 'hover') return 'charmed';
    if (now < tapUntil) return 'tap';
    if (now < actUntil) return 'act';
    if (now >= nextActAt) {
      actStart = now;
      actUntil = now + ACT_MS;
      actKind = Math.min(ACT_KINDS - 1, Math.floor(clamp(random(), 0, 1) * ACT_KINDS));
      nextActAt = actUntil + idleGap();
      return 'act';
    }
    if (cursor && cursor.x >= 0 && cursor.x <= 1 && cursor.y >= 0 && cursor.y <= 1) return 'hover';
    return 'idle';
  }

  function poseFor(state: StateId, now: number): { pose: Pose; grab: Grab | null } {
    const pose: Pose = { ...REST_POSE };
    let grab: Grab | null = null;

    if (cursor) {
      pose.leanX = clamp((cursor.x - 0.5) * 0.9, -1, 1);
      pose.leanY = clamp((cursor.y - 0.36) * 0.7, -1, 1);
    }

    switch (state) {
      case 'hover':
        pose.leanX *= 1.15;
        pose.leanY *= 1.15;
        pose.lift = 0.3;
        pose.scale = 1.02;
        break;
      case 'tap': {
        const t = clamp((now - tapStart) / (tapUntil - tapStart || 1), 0, 1);
        pose.squash = 0.45 * Math.sin(t * Math.PI * 3) * (1 - t);
        break;
      }
      case 'grab':
      case 'stretch':
      case 'pull': {
        const p = press!;
        let dx = p.x - p.x0;
        let dy = p.y - p.y0;
        const len = Math.hypot(dx, dy);
        if (len > MAX_PULL) {
          dx = (dx / len) * MAX_PULL;
          dy = (dy / len) * MAX_PULL;
        }
        grab = { x: p.x0, y: p.y0, dx, dy };
        if (state !== 'grab') pose.tilt = clamp(dx * 1.6, -0.6, 0.6);
        if (state === 'pull') pose.squash = -0.08;
        break;
      }
      case 'dizzy': {
        const t = now - dizzyStart;
        const fadeOut = clamp(1 - t / DIZZY_MS, 0, 1);
        const turn = (t / 1000) * Math.PI * 2 * 1.5;
        pose.tilt = Math.sin(turn) * 0.9 * fadeOut;
        pose.leanX = Math.cos(turn) * 0.8 * fadeOut;
        pose.leanY = 0.3 * fadeOut;
        break;
      }
      case 'charmed':
      case 'cheer':
        pose.leanX = clamp(contact.x, -1, 1) * 0.9;
        pose.leanY = clamp(contact.y, -1, 1) * 0.7;
        pose.lift = state === 'cheer' ? 1 : 0.6;
        pose.scale = state === 'cheer' ? 1.05 : 1.03;
        if (state === 'cheer') pose.squash = -0.1;
        break;
      case 'act': {
        const p = clamp((now - actStart) / ACT_MS, 0, 1);
        const swell = Math.sin(p * Math.PI);
        if (actKind === 0) pose.leanY += Math.sin(p * Math.PI * 4) * 0.8 * swell;
        else if (actKind === 1) pose.tilt = Math.sin(p * Math.PI * 2) * 0.7 * swell;
        else if (actKind === 2) {
          pose.leanX += Math.sin(p * Math.PI * 2) * swell;
          pose.leanY -= 0.2 * swell;
        } else {
          pose.lift = swell;
          pose.scale = 1 + 0.04 * swell;
          pose.squash = -0.1 * swell;
        }
        break;
      }
      case 'idle':
        break;
    }

    pose.leanY = clamp(pose.leanY + scroll * 0.6, -1.2, 1.6);
    pose.lift -= scroll * 0.2;
    return { pose, grab };
  }

  return {
    pointerMove(nx, ny, now) {
      if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
      cursor = { x: nx, y: ny };
      touched(now);
    },

    pointerLeave(now) {
      cursor = null;
      touched(now);
    },

    pointerDown(nx, ny, now) {
      if (!Number.isFinite(nx) || !Number.isFinite(ny)) return;
      press = { x0: nx, y0: ny, x: nx, y: ny, at: now };
      lastDir = 0;
      extreme = nx;
      reversals = [];
      touched(now);
    },

    pointerDrag(nx, ny, now) {
      if (!press || !Number.isFinite(nx) || !Number.isFinite(ny)) return;
      // Measured from the furthest point reached, not per event, so a shake is
      // seen the same whether the pointer reports 60 or 1000 times a second.
      if (lastDir === 0) {
        if (Math.abs(nx - extreme) >= SHAKE_MIN_TRAVEL) {
          lastDir = Math.sign(nx - extreme);
          extreme = nx;
        }
      } else if ((nx - extreme) * lastDir > 0) {
        extreme = nx;
      } else if (Math.abs(nx - extreme) >= SHAKE_MIN_TRAVEL) {
        lastDir = -lastDir;
        extreme = nx;
        reversals.push(now);
      }
      press.x = nx;
      press.y = ny;
      touched(now);
      reversals = reversals.filter((t) => now - t <= SHAKE_WINDOW_MS);
      if (reversals.length >= SHAKE_REVERSALS) {
        press = null;
        reversals = [];
        dizzyStart = now;
        dizzyUntil = now + DIZZY_MS;
      }
    },

    pointerUp(now) {
      if (!press) return;
      const travel = dragLength();
      if (travel < TAP_MAX_TRAVEL && now - press.at < TAP_MAX_MS) {
        tapStart = now;
        tapUntil = now + TAP_MS;
        pending.push({ x: press.x0, y: press.y0, radius: 0.22, vx: 0, vy: 0.9 });
      } else if (travel >= PULL_AT) {
        tapStart = now;
        tapUntil = now + RECOIL_MS;
      }
      press = null;
      touched(now);
    },

    pointerCancel(now) {
      if (!press) return;
      press = null;
      touched(now);
    },

    setScroll(progress) {
      if (Number.isFinite(progress)) scroll = clamp(progress, 0, 1);
    },

    setContact(mode, dirX, dirY, now) {
      contact = {
        mode,
        x: Number.isFinite(dirX) ? dirX : 0,
        y: Number.isFinite(dirY) ? dirY : 0,
      };
      if (mode === 'press') cheerUntil = now + CHEER_MS;
      touched(now);
    },

    update(now) {
      if (reduced) {
        pending = [];
        return { state: 'idle', pose: { ...REST_POSE }, grab: null, frame: 'base', prevFrame: 'base', fade: 1, impulses: [] };
      }
      const state = pickState(now);
      const { pose, grab } = poseFor(state, now);
      const wanted = resolveFrame(STATE_FRAMES[state], sources);
      if (wanted !== frame) {
        prevFrame = frame;
        frame = wanted;
        frameAt = now;
      }
      const impulses = pending;
      pending = [];
      return {
        state,
        pose,
        grab,
        frame,
        prevFrame,
        fade: clamp((now - frameAt) / CROSSFADE_MS, 0, 1),
        impulses,
      };
    },
  };
}
