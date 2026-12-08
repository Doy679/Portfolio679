import { describe, expect, it } from 'vitest';
import { MAX_PULL } from './brain';
import { REST_POSE, writeTargets } from './pose';
import { BLEED } from './renderer';
import { createSheet, minTriangleArea, step, type Sheet } from './sheet';

/** Runs the sheet and returns the worst triangle area and the furthest any node strayed outside the box. */
function run(sheet: Sheet, steps: number, grabAt: (i: number) => { x: number; y: number; dx: number; dy: number } | null) {
  let worstArea = Infinity;
  let worstStray = 0;
  for (let i = 0; i < steps; i++) {
    writeTargets(sheet, REST_POSE, grabAt(i), 0);
    step(sheet);
    worstArea = Math.min(worstArea, minTriangleArea(sheet));
    for (const v of sheet.pos) worstStray = Math.max(worstStray, -v, v - 1);
  }
  return { worstArea, worstStray };
}

const SPOTS = [0.2, 0.5, 0.8].flatMap((x) => [0.2, 0.5, 0.8].map((y) => ({ x, y })));
const DIRECTIONS = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);

describe('the sheet under the hardest pulls the brain allows', () => {
  it('never turns a triangle inside out while a spot is pulled and held, or after release', () => {
    for (const spot of SPOTS) {
      for (const angle of DIRECTIONS) {
        const sheet = createSheet();
        const grab = { ...spot, dx: Math.cos(angle) * MAX_PULL, dy: Math.sin(angle) * MAX_PULL };
        expect(run(sheet, 480, () => grab).worstArea).toBeGreaterThan(0);
        expect(run(sheet, 480, () => null).worstArea).toBeGreaterThan(0);
      }
    }
  }, 30_000);

  it('never turns a triangle inside out during a fast shake', () => {
    for (const spot of [{ x: 0.5, y: 0.35 }, { x: 0.3, y: 0.6 }, { x: 0.8, y: 0.2 }]) {
      for (const angle of [0, Math.PI / 4, Math.PI / 2]) {
        const sheet = createSheet();
        // Swing from one extreme to the other every 100ms.
        const result = run(sheet, 720, (i) => {
          const side = Math.floor(i / 24) % 2 === 0 ? 1 : -1;
          return { ...spot, dx: Math.cos(angle) * MAX_PULL * side, dy: Math.sin(angle) * MAX_PULL * side };
        });
        expect(result.worstArea).toBeGreaterThan(0);
      }
    }
  }, 30_000);

  it('keeps every node inside the extra canvas around the photo', () => {
    let worst = 0;
    for (const spot of [{ x: 0.5, y: 0.02 }, { x: 0.02, y: 0.5 }, { x: 0.98, y: 0.6 }, { x: 0, y: 0 }]) {
      for (const angle of DIRECTIONS) {
        const sheet = createSheet();
        const grab = { ...spot, dx: Math.cos(angle) * MAX_PULL, dy: Math.sin(angle) * MAX_PULL };
        worst = Math.max(worst, run(sheet, 480, () => grab).worstStray);
      }
    }
    expect(worst).toBeLessThan(BLEED);
  }, 30_000);
});
