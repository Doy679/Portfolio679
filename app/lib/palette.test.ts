import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast } from './contrast';

const css = readFileSync('app/globals.css', 'utf8');

/** The --color-* values declared in the first block that follows `marker`. */
function tokens(marker: string): Record<string, string> {
  const start = css.indexOf(marker);
  if (start < 0) throw new Error(`No block found for ${marker}`);
  const block = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const found: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--color-([a-z]+):\s*(#[0-9a-fA-F]{6})/g)) found[name] = value;
  return found;
}

const THEMES = { dark: tokens('@theme'), light: tokens(":root[data-theme='light']") };
const NAMES = ['ink', 'mist', 'soft', 'dim', 'ghost', 'line', 'edge', 'hi', 'bad', 'good'];

describe('contrast', () => {
  it('matches the WCAG reference values', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
    expect(contrast('#FFFFFF', '#FFFFFF')).toBe(1);
  });
});

describe.each(Object.entries(THEMES))('%s palette', (_name, theme) => {
  it('defines every colour token', () => {
    expect(Object.keys(theme).sort()).toEqual([...NAMES].sort());
  });

  it.each(['mist', 'soft', 'dim', 'bad', 'good'])('%s text reads at 4.5:1 or better on the page', (name) => {
    expect(contrast(theme[name], theme.ink)).toBeGreaterThanOrEqual(4.5);
  });

  it('large decorative text and input borders reach 3:1 on the page', () => {
    expect(contrast(theme.ghost, theme.ink)).toBeGreaterThanOrEqual(3);
  });

  it('button labels read at 4.5:1 or better, at rest and on hover', () => {
    expect(contrast(theme.ink, theme.mist)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(theme.ink, theme.hi)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the text levels in order, strongest first', () => {
    const levels = ['mist', 'soft', 'dim', 'ghost', 'edge', 'line'].map((name) => contrast(theme[name], theme.ink));
    expect(levels).toEqual([...levels].sort((a, b) => b - a));
  });
});
