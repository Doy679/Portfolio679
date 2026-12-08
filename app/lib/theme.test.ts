import { describe, expect, it } from 'vitest';
import { THEME_KEY, THEME_SCRIPT, otherTheme, resolveTheme } from './theme';

describe('resolveTheme', () => {
  it('uses a stored choice over the system preference', () => {
    expect(resolveTheme('light', false)).toBe('light');
    expect(resolveTheme('dark', true)).toBe('dark');
  });

  it('follows the system preference when nothing is stored', () => {
    expect(resolveTheme(null, true)).toBe('light');
    expect(resolveTheme(null, false)).toBe('dark');
  });

  it('ignores a stored value it does not recognise', () => {
    expect(resolveTheme('sepia', true)).toBe('light');
    expect(resolveTheme('', false)).toBe('dark');
  });
});

describe('otherTheme', () => {
  it('flips between the two themes', () => {
    expect(otherTheme('dark')).toBe('light');
    expect(otherTheme('light')).toBe('dark');
  });
});

/** Runs the inline script against stand-ins for the browser and returns the theme it set. */
function runScript(stored: string | null | Error, prefersLight: boolean): string | undefined {
  const dataset: Record<string, string> = {};
  const storage = {
    getItem(key: string) {
      if (stored instanceof Error) throw stored;
      return key === THEME_KEY ? stored : null;
    },
  };
  const matchMedia = (query: string) => ({ matches: query.includes('light') ? prefersLight : !prefersLight });
  new Function('localStorage', 'matchMedia', 'document', THEME_SCRIPT)(storage, matchMedia, { documentElement: { dataset } });
  return dataset.theme;
}

describe('THEME_SCRIPT', () => {
  it('agrees with resolveTheme for every stored value and system preference', () => {
    for (const stored of ['light', 'dark', 'sepia', null]) {
      for (const prefersLight of [true, false]) {
        expect(runScript(stored, prefersLight)).toBe(resolveTheme(stored, prefersLight));
      }
    }
  });

  it('still sets a theme when storage is blocked', () => {
    expect(runScript(new Error('blocked'), true)).toBe('light');
    expect(runScript(new Error('blocked'), false)).toBe('dark');
  });
});
