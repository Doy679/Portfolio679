import { describe, expect, it } from 'vitest';
import { portraitBus, type ContactSignal } from './bus';

describe('portraitBus', () => {
  it('delivers signals to subscribers until they unsubscribe', () => {
    const seen: ContactSignal[] = [];
    const off = portraitBus.on((signal) => seen.push(signal));
    portraitBus.emit({ mode: 'hover', x: 10, y: 20 });
    off();
    portraitBus.emit({ mode: 'none', x: 0, y: 0 });
    expect(seen).toEqual([{ mode: 'hover', x: 10, y: 20 }]);
  });

  it('keeps delivering to others when one subscriber throws', () => {
    const seen: string[] = [];
    const offBad = portraitBus.on(() => {
      throw new Error('boom');
    });
    const offGood = portraitBus.on((signal) => seen.push(signal.mode));
    portraitBus.emit({ mode: 'press', x: 0, y: 0 });
    offBad();
    offGood();
    expect(seen).toEqual(['press']);
  });
});
