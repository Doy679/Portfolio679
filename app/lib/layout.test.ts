import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const layout = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), '..', 'layout.tsx'),
  'utf8',
);

describe('root layout', () => {
  // Netlify adds a comment to <head> on the live site. React can skip over
  // that for the tags Next places there, but not for an element of ours: with
  // the theme script in <head>, hydration failed on every page, React rebuilt
  // the document and the visitor's theme was dropped.
  it('renders nothing of its own inside <head>', () => {
    expect(layout).not.toMatch(/<head[\s>]/);
  });

  it('still sets the theme before anything is painted', () => {
    const body = layout.slice(layout.indexOf('<body'));
    expect(body.indexOf('THEME_SCRIPT')).toBeGreaterThan(-1);
    expect(body.indexOf('THEME_SCRIPT')).toBeLessThan(body.indexOf('{children}'));
  });
});
