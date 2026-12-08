import { describe, expect, it } from 'vitest';
import {
  FIXED_DT,
  MAX_STEPS_PER_FRAME,
  advance,
  createSheet,
  energy,
  impulse,
  step,
  untangle,
  type Sheet,
} from './sheet';

function expectMonotonic(sheet: Sheet) {
  const { cols, rows } = sheet.cfg;
  for (let r = 0; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      const a = sheet.pos[(r * cols + c - 1) * 2];
      const b = sheet.pos[(r * cols + c) * 2];
      expect(b).toBeGreaterThan(a);
    }
  }
  for (let c = 0; c < cols; c++) {
    for (let r = 1; r < rows; r++) {
      const a = sheet.pos[((r - 1) * cols + c) * 2 + 1];
      const b = sheet.pos[(r * cols + c) * 2 + 1];
      expect(b).toBeGreaterThan(a);
    }
  }
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('advance', () => {
  it('runs four fixed steps for one 60Hz frame', () => {
    const sheet = createSheet();
    expect(advance(sheet, 1 / 60)).toBe(4);
  });

  it('carries leftover time between frames', () => {
    const sheet = createSheet();
    expect(advance(sheet, 1 / 480)).toBe(0);
    expect(advance(sheet, 1 / 480)).toBe(1);
  });

  it('caps the steps after a long pause and drops the backlog', () => {
    const sheet = createSheet();
    expect(advance(sheet, 600)).toBe(MAX_STEPS_PER_FRAME);
    expect(sheet.acc).toBeLessThan(FIXED_DT);
  });
});

describe('step', () => {
  it('keeps a resting sheet at rest', () => {
    const sheet = createSheet();
    for (let i = 0; i < 240; i++) step(sheet);
    expect(energy(sheet)).toBe(0);
  });

  it('settles back to rest after an impulse', () => {
    const sheet = createSheet();
    impulse(sheet, 0.5, 0.5, 0.2, 3, -2);
    step(sheet);
    expect(energy(sheet)).toBeGreaterThan(0);
    for (let i = 0; i < 240 * 4; i++) step(sheet);
    expect(energy(sheet)).toBeLessThan(1e-6);
  });

  it('stays finite, unfolded and bounded while targets thrash', () => {
    const sheet = createSheet();
    const rand = seeded(7);
    // Untangling may push a node past the clamp by at most one squeezed row or column.
    const slack = sheet.cfg.minGap;
    for (let frame = 0; frame < 960; frame++) {
      if (frame % 20 === 0) {
        for (let i = 0; i < sheet.target.length; i++) {
          sheet.target[i] = sheet.rest[i] + (rand() * 4 - 2);
        }
      }
      step(sheet);
    }
    expectMonotonic(sheet);
    for (let i = 0; i < sheet.pos.length; i += 2) {
      const dx = sheet.pos[i] - sheet.rest[i];
      const dy = sheet.pos[i + 1] - sheet.rest[i + 1];
      expect(Number.isFinite(dx) && Number.isFinite(dy)).toBe(true);
      expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(sheet.cfg.maxOffset + slack);
    }
  });

  it('recovers from non-finite values', () => {
    const sheet = createSheet();
    sheet.pos[10] = NaN;
    sheet.vel[11] = Infinity;
    sheet.pos[40] = -Infinity;
    step(sheet);
    for (let i = 0; i < sheet.pos.length; i++) {
      expect(Number.isFinite(sheet.pos[i])).toBe(true);
      expect(Number.isFinite(sheet.vel[i])).toBe(true);
    }
  });
});

describe('untangle', () => {
  it('restores strict row and column order from crossed positions', () => {
    const sheet = createSheet();
    const rand = seeded(3);
    for (let i = 0; i < sheet.pos.length; i++) sheet.pos[i] = rand() * 2 - 0.5;
    untangle(sheet);
    expectMonotonic(sheet);
  });

  it('leaves an ordered sheet untouched', () => {
    const sheet = createSheet();
    const before = Float32Array.from(sheet.pos);
    untangle(sheet);
    expect(Array.from(sheet.pos)).toEqual(Array.from(before));
  });
});
