import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) && !entry.name.includes('.test.') ? [full] : [];
  });
}

describe('fonts', () => {
  // The build once failed on Vercel because Google Fonts answered with a URL
  // the bundler could not parse. Fonts ship with the repo so a build never
  // depends on what a third-party server returns that minute.
  it('does not fetch fonts from Google at build time', () => {
    const offenders = sourceFiles(appDir).filter((file) =>
      readFileSync(file, 'utf8').includes('next/font/google'),
    );
    expect(offenders).toEqual([]);
  });

  it('ships every font file the layout points at', () => {
    const layout = readFileSync(join(appDir, 'layout.tsx'), 'utf8');
    const paths = [...layout.matchAll(/['"](\.\/fonts\/[^'"]+\.woff2)['"]/g)].map((m) => m[1]);

    // Seven Kanit weights and one variable JetBrains Mono file.
    expect(paths).toHaveLength(8);
    for (const path of paths) {
      const file = join(appDir, path);
      expect(existsSync(file), path).toBe(true);
      expect(readFileSync(file).subarray(0, 4).toString('latin1'), path).toBe('wOF2');
    }
  });
});
