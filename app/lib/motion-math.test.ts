import { describe, expect, it } from 'vitest';
import { cardTargetScale, marqueeOffset, marqueeTravel, wrapOffset } from './motion-math';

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

describe('wrapOffset', () => {
  it('keeps an offset inside one repeat of the row', () => {
    expect(wrapOffset(250, 1000)).toBe(250);
    expect(wrapOffset(1250, 1000)).toBe(250);
    expect(wrapOffset(5000, 1000)).toBe(0);
  });

  it('wraps negative offsets forward, so a row can run in either direction', () => {
    expect(wrapOffset(-250, 1000)).toBe(750);
    expect(wrapOffset(-2250, 1000)).toBe(750);
  });

  it('returns 0 when the row has not been measured yet', () => {
    expect(wrapOffset(300, 0)).toBe(0);
    expect(wrapOffset(300, NaN)).toBe(0);
    expect(wrapOffset(NaN, 1000)).toBe(0);
  });
});

describe('marqueeTravel', () => {
  it('adds steady drift to the scroll-driven offset', () => {
    expect(marqueeTravel(330, 2000, 40)).toBe(410);
  });

  it('still moves when the page has not scrolled', () => {
    expect(marqueeTravel(0, 1000, 40)).toBe(40);
  });
});
