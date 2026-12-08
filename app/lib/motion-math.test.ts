import { describe, expect, it } from 'vitest';
import { cardTargetScale, marqueeOffset } from './motion-math';

describe('marqueeOffset', () => {
  it('is 30% of how far the section has travelled into view', () => {
    expect(marqueeOffset(1000, 800, 900)).toBeCloseTo(330, 10);
  });

  it('is zero when the section top is exactly one viewport below the scroll position', () => {
    expect(marqueeOffset(100, 1000, 900)).toBe(0);
  });
});

describe('cardTargetScale', () => {
  it('shrinks earlier cards more', () => {
    expect(cardTargetScale(0, 3)).toBeCloseTo(0.94, 10);
    expect(cardTargetScale(1, 3)).toBeCloseTo(0.97, 10);
  });

  it('leaves the last card at full size', () => {
    expect(cardTargetScale(2, 3)).toBe(1);
  });
});
