// Turns a pose (how the figure is leaning, lifting, squashing) into per-node
// targets for the sheet. Coordinates are normalised to the portrait box.

import type { Sheet } from './sheet';

export interface Pose {
  /** -1..1, positive leans right. */
  leanX: number;
  /** -1..1, positive looks down. */
  leanY: number;
  /** Positive rises. */
  lift: number;
  /** 1 is natural size. */
  scale: number;
  /** Positive is shorter and wider. */
  squash: number;
  /** Positive tips the head to the right. */
  tilt: number;
}

export const REST_POSE: Pose = { leanX: 0, leanY: 0, lift: 0, scale: 1, squash: 0, tilt: 0 };

/** A press held on the photo: where it started and how far it has been dragged. */
export interface Grab {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

// Measured on public/portrait.webp (1200x1424): the face sits around here.
const FACE_X = 0.5;
const FACE_Y = 0.34;

const LEAN_X = 0.06;
const LEAN_Y = 0.045;
const LIFT = 0.03;
const TILT = 0.14;
const BREATH = 0.006;
const GRAB_RADIUS = 0.28;
const NECK_Y = 0.72;

function smoothstep(a: number, b: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** How freely a height can move: 1 up top, 0 on the bottom edge, which stays put. */
function freedom(y: number): number {
  return 1 - smoothstep(0.7, 1, y);
}

/** 0..1: how near the viewer a point is. The face is nearest, the bottom edge is fixed. */
export function depthAt(x: number, y: number): number {
  const head = Math.exp(-(((x - FACE_X) / 0.2) ** 2 + ((y - FACE_Y) / 0.26) ** 2));
  return (0.3 + 0.7 * head) * freedom(y);
}

export function writeTargets(sheet: Sheet, pose: Pose, grab: Grab | null, breath: number): void {
  const { rest, target } = sheet;
  const sx = pose.scale * (1 + pose.squash * 0.6) - 1;
  const sy = pose.scale * (1 - pose.squash) - 1;
  for (let i = 0; i < rest.length; i += 2) {
    const x = rest[i];
    const y = rest[i + 1];
    const free = freedom(y);
    const depth = depthAt(x, y);

    let tx = x + (x - 0.5) * sx * free;
    let ty = y + (y - 1) * sy * free;

    tx += pose.leanX * LEAN_X * depth;
    ty += pose.leanY * LEAN_Y * depth;
    ty -= pose.lift * LIFT * free;
    ty -= breath * BREATH * free;

    // Tip around the base of the neck, more for nearer points, written as a
    // delta so a zero tilt changes nothing.
    const angle = pose.tilt * TILT * depth;
    const px = x - 0.5;
    const py = y - NECK_Y;
    tx += px * (Math.cos(angle) - 1) - py * Math.sin(angle);
    ty += px * Math.sin(angle) + py * (Math.cos(angle) - 1);

    if (grab) {
      const d2 = (x - grab.x) ** 2 + (y - grab.y) ** 2;
      const w = Math.exp(-d2 / (GRAB_RADIUS * GRAB_RADIUS));
      tx += grab.dx * w;
      ty += grab.dy * w;
    }

    target[i] = tx;
    target[i + 1] = ty;
  }
}
