import { describe, expect, it } from 'vitest';
import { REST_POSE } from './pose';
import {
  CROSSFADE_MS,
  FRAME_SOURCES,
  IDLE_MAX_MS,
  IDLE_MIN_MS,
  MAX_PULL,
  createBrain,
  resolveFrame,
  type FrameId,
} from './brain';

const withCharmed: Record<FrameId, string | null> = { ...FRAME_SOURCES, charmed: '/charmed.webp' };

describe('resolveFrame', () => {
  it('falls back to the base photo when a frame has no image yet', () => {
    expect(resolveFrame('happy')).toBe('base');
  });

  it('uses a frame once an image is listed for it', () => {
    expect(resolveFrame('happy', { ...FRAME_SOURCES, happy: '/happy.webp' })).toBe('happy');
  });
});

describe('tap', () => {
  it('reacts to a quick press with one ripple, then returns to idle', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.4, 1000);
    brain.pointerUp(1100);
    const frame = brain.update(1101);
    expect(frame.state).toBe('tap');
    expect(frame.impulses).toHaveLength(1);
    expect(brain.update(1102).impulses).toHaveLength(0);
    expect(brain.update(1600).state).toBe('idle');
  });
});

describe('grab escalation', () => {
  it('goes from grab to stretch to pull as the drag grows', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.5, 0);
    brain.pointerDrag(0.55, 0.5, 400);
    expect(brain.update(401).state).toBe('grab');
    brain.pointerDrag(0.65, 0.5, 800);
    expect(brain.update(801).state).toBe('stretch');
    brain.pointerDrag(0.8, 0.5, 1200);
    expect(brain.update(1201).state).toBe('pull');
  });

  it('limits how far the photo can be pulled', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.5, 0);
    brain.pointerDrag(5.5, 0.5, 500);
    const { grab } = brain.update(501);
    expect(grab).not.toBeNull();
    expect(Math.hypot(grab!.dx, grab!.dy)).toBeLessThanOrEqual(MAX_PULL + 1e-9);
  });

  it('lets go when the press ends', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.5, 0);
    brain.pointerDrag(0.6, 0.5, 500);
    brain.pointerUp(900);
    expect(brain.update(901).grab).toBeNull();
  });
});

describe('fast shake', () => {
  it('drops the grab and goes dizzy for 2600ms', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.4, 0);
    let t = 0;
    for (const x of [0.6, 0.4, 0.6, 0.4, 0.6]) {
      t += 100;
      brain.pointerDrag(x, 0.4, t);
    }
    const frame = brain.update(t + 1);
    expect(frame.state).toBe('dizzy');
    expect(frame.grab).toBeNull();
    expect(brain.update(t + 2599).state).toBe('dizzy');
    expect(brain.update(t + 2601).state).not.toBe('dizzy');
  });

  it('does not trigger on a slow back-and-forth', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.4, 0);
    let t = 0;
    for (const x of [0.6, 0.4, 0.6, 0.4, 0.6]) {
      t += 600;
      brain.pointerDrag(x, 0.4, t);
    }
    expect(brain.update(t + 1).state).not.toBe('dizzy');
  });
});

describe('idle acts', () => {
  it('waits at least 30 seconds', () => {
    const brain = createBrain({ now: 0, random: () => 0 });
    expect(brain.update(IDLE_MIN_MS - 1).state).toBe('idle');
    expect(brain.update(IDLE_MIN_MS + 1).state).toBe('act');
  });

  it('waits at most 45 seconds', () => {
    const brain = createBrain({ now: 0, random: () => 0.999999 });
    expect(brain.update(IDLE_MAX_MS - 1000).state).toBe('idle');
    expect(brain.update(IDLE_MAX_MS + 1).state).toBe('act');
  });

  it('is postponed by any input and ends on its own', () => {
    const brain = createBrain({ now: 0, random: () => 0 });
    brain.pointerMove(3, 3, 29000);
    expect(brain.update(30001).state).toBe('idle');
    expect(brain.update(59001).state).toBe('act');
    expect(brain.update(59001 + 2500).state).toBe('idle');
  });
});

describe('contact button', () => {
  it('leans toward the button when it is hovered', () => {
    const brain = createBrain({ now: 0 });
    brain.setContact('hover', 1, 1, 10);
    const frame = brain.update(11);
    expect(frame.state).toBe('charmed');
    expect(frame.pose.leanX).toBeGreaterThan(0);
    expect(frame.pose.leanY).toBeGreaterThan(0);
  });

  it('cheers when it is pressed', () => {
    const brain = createBrain({ now: 0 });
    brain.setContact('press', 1, 1, 10);
    expect(brain.update(11).state).toBe('cheer');
  });

  it('returns to idle when the pointer leaves the button', () => {
    const brain = createBrain({ now: 0 });
    brain.setContact('hover', 1, 1, 10);
    brain.setContact('none', 0, 0, 20);
    expect(brain.update(21).state).toBe('idle');
  });
});

describe('expression frames', () => {
  it('crossfades to a new frame within 70ms', () => {
    const brain = createBrain({ now: 0, sources: withCharmed });
    expect(brain.update(1).fade).toBe(1);
    brain.setContact('hover', 1, 0, 100);
    const start = brain.update(100);
    expect(start.frame).toBe('charmed');
    expect(start.prevFrame).toBe('base');
    expect(start.fade).toBe(0);
    expect(brain.update(100 + CROSSFADE_MS / 2).fade).toBeCloseTo(0.5, 5);
    expect(brain.update(100 + CROSSFADE_MS).fade).toBe(1);
  });

  it('stays on the base photo while no extra frames exist', () => {
    const brain = createBrain({ now: 0 });
    brain.setContact('hover', 1, 0, 100);
    const frame = brain.update(101);
    expect(frame.frame).toBe('base');
    expect(frame.fade).toBe(1);
  });
});

describe('cursor', () => {
  it('leans toward the cursor and hovers when it is over the portrait', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerMove(0.9, 0.3, 10);
    const frame = brain.update(11);
    expect(frame.state).toBe('hover');
    expect(frame.pose.leanX).toBeGreaterThan(0);
    brain.pointerMove(-2, 0.3, 20);
    const away = brain.update(21);
    expect(away.state).toBe('idle');
    expect(away.pose.leanX).toBeLessThan(0);
  });

  it('ignores non-finite coordinates', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerMove(0.9, 0.5, 10);
    const before = brain.update(11).pose;
    brain.pointerMove(NaN, 0.5, 12);
    brain.pointerDown(Infinity, 0.5, 13);
    const after = brain.update(14);
    expect(after.pose).toEqual(before);
    expect(after.grab).toBeNull();
  });

  it('looks down as the page scrolls', () => {
    const brain = createBrain({ now: 0 });
    const top = brain.update(1).pose.leanY;
    brain.setScroll(1);
    expect(brain.update(2).pose.leanY).toBeGreaterThan(top + 0.5);
  });
});

describe('reduced motion', () => {
  it('holds the rest pose whatever happens', () => {
    const brain = createBrain({ now: 0, reducedMotion: true, random: () => 0 });
    brain.pointerMove(0.9, 0.2, 10);
    brain.pointerDown(0.5, 0.5, 20);
    brain.pointerDrag(0.9, 0.5, 30);
    brain.setScroll(1);
    const frame = brain.update(40000);
    expect(frame.state).toBe('idle');
    expect(frame.pose).toEqual(REST_POSE);
    expect(frame.grab).toBeNull();
    expect(frame.impulses).toHaveLength(0);
  });
});

describe('review fixes', () => {
  it('does not treat a cancelled press (a scroll that began on the photo) as a tap', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.4, 1000);
    brain.pointerCancel(1050);
    const frame = brain.update(1051);
    expect(frame.state).toBe('idle');
    expect(frame.impulses).toHaveLength(0);
    expect(frame.grab).toBeNull();
  });

  it('detects a shake made of many small pointer movements', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.4, 0);
    let t = 0;
    let x = 0.5;
    // Five sweeps of 0.2, each made of 40 tiny moves 4ms apart, as a fast mouse reports them.
    for (let sweep = 0; sweep < 5; sweep++) {
      const dir = sweep % 2 === 0 ? 1 : -1;
      for (let k = 0; k < 40; k++) {
        t += 4;
        x += dir * 0.005;
        brain.pointerDrag(x, 0.4, t);
      }
    }
    expect(brain.update(t + 1).state).toBe('dizzy');
  });

  it('ignores hand tremor when counting shake reversals', () => {
    const brain = createBrain({ now: 0 });
    brain.pointerDown(0.5, 0.4, 0);
    let t = 0;
    for (let k = 0; k < 60; k++) {
      t += 8;
      brain.pointerDrag(0.5 + (k % 2 === 0 ? 0.004 : -0.004), 0.4, t);
    }
    expect(brain.update(t + 1).state).not.toBe('dizzy');
  });
});
