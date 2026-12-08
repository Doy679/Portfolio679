import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { CASE_STUDIES } from './case-studies';
import { caseStudyShots } from './content';

const file = (src: string) => path.join(process.cwd(), 'public', decodeURIComponent(src));

describe('case-study views', () => {
  // The frame on the case-study page is 16:10. A wider screenshot loses its
  // sides there, and a smaller one is stretched soft.
  it('give every case study a main view made for the 16:10 frame', async () => {
    for (const { project } of CASE_STUDIES) {
      const { main } = caseStudyShots(project.title);
      expect(existsSync(file(main.src)), `${project.title}: ${main.src}`).toBe(true);
      const { width = 0, height = 1 } = await sharp(file(main.src)).metadata();
      expect(width, `${project.title} width`).toBeGreaterThanOrEqual(1440);
      expect(width / height, `${project.title} shape`).toBeCloseTo(1.6, 1);
    }
  });

  it('add either no further views or a pair, all of them real files', () => {
    for (const { project } of CASE_STUDIES) {
      const { more } = caseStudyShots(project.title);
      expect([0, 2], project.title).toContain(more.length);
      for (const shot of more) expect(existsSync(file(shot.src)), `${project.title}: ${shot.src}`).toBe(true);
    }
  });
});
