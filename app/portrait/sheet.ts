// A soft sheet: a grid of nodes that chase their targets through damped-wave
// physics. Coordinates are normalised to the portrait box (0..1, y down).

export const FIXED_DT = 1 / 240;
export const MAX_STEPS_PER_FRAME = 12;

export interface SheetConfig {
  cols: number;
  rows: number;
  /** Pull of each node toward its own target. */
  stiffness: number;
  /** Pull of each node toward its neighbours' displacement (carries the wave). */
  coupling: number;
  damping: number;
  /** Largest distance a node or its target may sit from rest. */
  maxOffset: number;
  /** Smallest allowed gap between neighbours, as a fraction of rest spacing. */
  minGap: number;
}

export const DEFAULT_SHEET: SheetConfig = {
  cols: 21,
  rows: 25,
  stiffness: 90,
  coupling: 2600,
  damping: 9,
  maxOffset: 0.3,
  minGap: 0.25,
};

export interface Sheet {
  cfg: SheetConfig;
  rest: Float32Array;
  target: Float32Array;
  pos: Float32Array;
  vel: Float32Array;
  /** Unsimulated time carried to the next frame, in seconds. */
  acc: number;
  /** Scratch: displacement from target. */
  u: Float32Array;
}

export function createSheet(cfg: Partial<SheetConfig> = {}): Sheet {
  const full = { ...DEFAULT_SHEET, ...cfg };
  const { cols, rows } = full;
  const rest = new Float32Array(cols * rows * 2);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 2;
      rest[i] = c / (cols - 1);
      rest[i + 1] = r / (rows - 1);
    }
  }
  return {
    cfg: full,
    rest,
    target: Float32Array.from(rest),
    pos: Float32Array.from(rest),
    vel: new Float32Array(rest.length),
    acc: 0,
    u: new Float32Array(rest.length),
  };
}

/** Advance by real elapsed time. Returns how many fixed steps ran. */
export function advance(sheet: Sheet, dtSeconds: number): number {
  if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return 0;
  sheet.acc += dtSeconds;
  let steps = 0;
  // The small epsilon stops float error from costing a step on exact multiples.
  while (sheet.acc + 1e-9 >= FIXED_DT && steps < MAX_STEPS_PER_FRAME) {
    step(sheet);
    sheet.acc -= FIXED_DT;
    steps++;
  }
  if (steps === MAX_STEPS_PER_FRAME) {
    // After a long pause (hidden tab) drop the backlog instead of fast-forwarding.
    sheet.acc = sheet.acc % FIXED_DT;
  }
  if (sheet.acc < 0) sheet.acc = 0;
  return steps;
}

export function step(sheet: Sheet): void {
  const { cfg, rest, target, pos, vel, u } = sheet;
  const { cols, rows, stiffness, coupling, damping, maxOffset } = cfg;
  const n = cols * rows;

  // Sanitise targets and measure displacement from them.
  for (let k = 0; k < n; k++) {
    const i = k * 2;
    let tx = target[i];
    let ty = target[i + 1];
    if (!Number.isFinite(tx) || !Number.isFinite(ty)) {
      tx = rest[i];
      ty = rest[i + 1];
    }
    const ox = tx - rest[i];
    const oy = ty - rest[i + 1];
    const len = Math.hypot(ox, oy);
    if (len > maxOffset) {
      tx = rest[i] + (ox / len) * maxOffset;
      ty = rest[i + 1] + (oy / len) * maxOffset;
    }
    target[i] = tx;
    target[i + 1] = ty;
    if (
      !Number.isFinite(pos[i]) ||
      !Number.isFinite(pos[i + 1]) ||
      !Number.isFinite(vel[i]) ||
      !Number.isFinite(vel[i + 1])
    ) {
      pos[i] = tx;
      pos[i + 1] = ty;
      vel[i] = 0;
      vel[i + 1] = 0;
    }
    u[i] = pos[i] - tx;
    u[i + 1] = pos[i + 1] - ty;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 2;
      let lx = 0;
      let ly = 0;
      if (c > 0) {
        lx += u[i - 2] - u[i];
        ly += u[i - 1] - u[i + 1];
      }
      if (c < cols - 1) {
        lx += u[i + 2] - u[i];
        ly += u[i + 3] - u[i + 1];
      }
      if (r > 0) {
        lx += u[i - cols * 2] - u[i];
        ly += u[i - cols * 2 + 1] - u[i + 1];
      }
      if (r < rows - 1) {
        lx += u[i + cols * 2] - u[i];
        ly += u[i + cols * 2 + 1] - u[i + 1];
      }
      vel[i] += (-stiffness * u[i] + coupling * lx - damping * vel[i]) * FIXED_DT;
      vel[i + 1] += (-stiffness * u[i + 1] + coupling * ly - damping * vel[i + 1]) * FIXED_DT;
    }
  }

  for (let k = 0; k < n; k++) {
    const i = k * 2;
    pos[i] += vel[i] * FIXED_DT;
    pos[i + 1] += vel[i + 1] * FIXED_DT;
    const ox = pos[i] - rest[i];
    const oy = pos[i + 1] - rest[i + 1];
    const len = Math.hypot(ox, oy);
    if (len > maxOffset) {
      pos[i] = rest[i] + (ox / len) * maxOffset;
      pos[i + 1] = rest[i + 1] + (oy / len) * maxOffset;
      vel[i] *= 0.5;
      vel[i + 1] *= 0.5;
    }
  }

  untangle(sheet);
}

/** Keep every row ordered in x and every column ordered in y, so the sheet cannot fold. */
export function untangle(sheet: Sheet): void {
  const { cols, rows, minGap } = sheet.cfg;
  const gapX = minGap / (cols - 1);
  const gapY = minGap / (rows - 1);
  for (let r = 0; r < rows; r++) {
    orderLine(sheet, r * cols * 2, 2, cols, gapX);
  }
  for (let c = 0; c < cols; c++) {
    orderLine(sheet, c * 2 + 1, cols * 2, rows, gapY);
  }
}

function orderLine(sheet: Sheet, start: number, stride: number, count: number, gap: number): void {
  const { pos, vel } = sheet;
  // Share each correction between the pair so the fix does not drift one way.
  for (let k = 1; k < count; k++) {
    const a = start + (k - 1) * stride;
    const b = start + k * stride;
    const short = gap - (pos[b] - pos[a]);
    if (short > 0) {
      pos[a] -= short / 2;
      pos[b] += short / 2;
      const v = (vel[a] + vel[b]) / 2;
      vel[a] = v;
      vel[b] = v;
    }
  }
  // Then guarantee the order.
  for (let k = 1; k < count; k++) {
    const a = start + (k - 1) * stride;
    const b = start + k * stride;
    if (!(pos[b] - pos[a] >= gap)) {
      pos[b] = pos[a] + gap;
      vel[b] = vel[a];
    }
  }
}

/** Kick the nodes around (x, y) with a velocity that falls off with distance. */
export function impulse(sheet: Sheet, x: number, y: number, radius: number, vx: number, vy: number): void {
  if (![x, y, radius, vx, vy].every(Number.isFinite) || radius <= 0) return;
  const { rest, vel } = sheet;
  for (let i = 0; i < rest.length; i += 2) {
    const d2 = (rest[i] - x) ** 2 + (rest[i + 1] - y) ** 2;
    const w = Math.exp(-d2 / (radius * radius));
    vel[i] += vx * w;
    vel[i + 1] += vy * w;
  }
}

export function energy(sheet: Sheet): number {
  const { pos, target, vel } = sheet;
  let e = 0;
  for (let i = 0; i < pos.length; i++) {
    const d = pos[i] - target[i];
    e += d * d + vel[i] * vel[i];
  }
  return e;
}
