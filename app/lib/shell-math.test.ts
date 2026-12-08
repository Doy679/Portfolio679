import { describe, expect, it } from 'vitest';
import { activeIndex, cebuTime, scrollProgress, tilt, toggleOpen } from './shell-math';

describe('activeIndex', () => {
  // tops are each section's distance from the top of the viewport
  it('is the last section whose top has passed the reading line', () => {
    expect(activeIndex([-900, -100, 600, 1400], 200)).toBe(1);
    expect(activeIndex([-900, -100, 150, 1400], 200)).toBe(2);
  });

  it('is the first section before any has passed, and when there are none', () => {
    expect(activeIndex([300, 900], 200)).toBe(0);
    expect(activeIndex([], 200)).toBe(0);
  });

  it('is the last section once the page is scrolled to its end', () => {
    expect(activeIndex([-2000, -1200, 500], 200, true)).toBe(2);
  });

  it('ignores positions that are not numbers', () => {
    expect(activeIndex([-10, Number.NaN, 900], 200)).toBe(0);
  });
});

describe('tilt', () => {
  const box = { left: 100, top: 200, width: 400, height: 500 };

  it('is 0,0 at the centre and ±1 at the edges', () => {
    expect(tilt(300, 450, box)).toEqual({ x: 0, y: 0 });
    expect(tilt(500, 700, box)).toEqual({ x: 1, y: 1 });
    expect(tilt(100, 200, box)).toEqual({ x: -1, y: -1 });
  });

  it('never goes past ±1 however far the pointer is', () => {
    expect(tilt(5000, -5000, box)).toEqual({ x: 1, y: -1 });
  });

  it('is 0,0 for a box with no size or a bad pointer', () => {
    expect(tilt(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ x: 0, y: 0 });
    expect(tilt(Number.NaN, 10, box)).toEqual({ x: 0, y: 0 });
  });
});

describe('cebuTime', () => {
  it('shows Philippine time (UTC+8) as HH:MM whatever the viewer zone', () => {
    expect(cebuTime(new Date('2026-12-08T05:07:00Z'))).toBe('13:07');
    expect(cebuTime(new Date('2026-12-08T16:30:00Z'))).toBe('00:30');
  });
});

describe('scrollProgress', () => {
  it('runs from 0 at the top to 1 at the bottom', () => {
    expect(scrollProgress(0, 3000, 1000)).toBe(0);
    expect(scrollProgress(1000, 3000, 1000)).toBe(0.5);
    expect(scrollProgress(2000, 3000, 1000)).toBe(1);
  });

  it('stays within 0 and 1 during overscroll', () => {
    expect(scrollProgress(-80, 3000, 1000)).toBe(0);
    expect(scrollProgress(2100, 3000, 1000)).toBe(1);
  });

  it('is 0 when the page does not scroll or the numbers are unusable', () => {
    expect(scrollProgress(0, 800, 1000)).toBe(0);
    expect(scrollProgress(0, 1000, 1000)).toBe(0);
    expect(scrollProgress(Number.NaN, 3000, 1000)).toBe(0);
  });
});

describe('toggleOpen', () => {
  it('opens a card when none or another one is open', () => {
    expect(toggleOpen(null, 'UI/UX Design')).toBe('UI/UX Design');
    expect(toggleOpen('Web Animation', 'UI/UX Design')).toBe('UI/UX Design');
  });

  it('closes the card that is already open', () => {
    expect(toggleOpen('UI/UX Design', 'UI/UX Design')).toBeNull();
  });
});
