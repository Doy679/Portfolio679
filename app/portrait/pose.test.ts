import { describe, expect, it } from 'vitest';
import { createSheet } from './sheet';
import { REST_POSE, depthAt, writeTargets } from './pose';

function nodeIndex(sheet: ReturnType<typeof createSheet>, x: number, y: number) {
  const { cols, rows } = sheet.cfg;
  const c = Math.round(x * (cols - 1));
  const r = Math.round(y * (rows - 1));
  return (r * cols + c) * 2;
}

describe('depthAt', () => {
  it('is deeper at the face than at the chest', () => {
    expect(depthAt(0.5, 0.34)).toBeGreaterThan(depthAt(0.5, 0.8));
  });

  it('is zero along the bottom edge', () => {
    for (const x of [0, 0.3, 0.5, 1]) expect(depthAt(x, 1)).toBe(0);
  });
});

describe('writeTargets', () => {
  it('leaves targets at rest for the rest pose', () => {
    const sheet = createSheet();
    writeTargets(sheet, REST_POSE, null, 0);
    expect(Array.from(sheet.target)).toEqual(Array.from(sheet.rest));
  });

  it('leans the head further than the shoulders and pins the bottom row', () => {
    const sheet = createSheet();
    writeTargets(sheet, { ...REST_POSE, leanX: 1 }, null, 0);
    const face = nodeIndex(sheet, 0.5, 0.34);
    const shoulder = nodeIndex(sheet, 0.5, 0.8);
    const faceShift = sheet.target[face] - sheet.rest[face];
    const shoulderShift = sheet.target[shoulder] - sheet.rest[shoulder];
    expect(faceShift).toBeGreaterThan(0);
    expect(faceShift).toBeGreaterThan(shoulderShift * 2);
    const { cols, rows } = sheet.cfg;
    for (let c = 0; c < cols; c++) {
      const i = ((rows - 1) * cols + c) * 2;
      expect(sheet.target[i]).toBe(sheet.rest[i]);
      expect(sheet.target[i + 1]).toBe(sheet.rest[i + 1]);
    }
  });

  it('moves the grabbed spot by the grab offset and fades with distance', () => {
    const sheet = createSheet();
    writeTargets(sheet, REST_POSE, { x: 0.5, y: 0.5, dx: 0.2, dy: 0 }, 0);
    const held = nodeIndex(sheet, 0.5, 0.5);
    const far = nodeIndex(sheet, 0, 0);
    expect(sheet.target[held] - sheet.rest[held]).toBeCloseTo(0.2, 5);
    expect(sheet.target[far] - sheet.rest[far]).toBeLessThan(0.02);
  });
});
