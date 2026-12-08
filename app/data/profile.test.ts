import { describe, expect, it } from 'vitest';
import { PROFILE, SECTIONS } from './profile';
import { projects } from './projects';

describe('sections', () => {
  it('are numbered 01, 02, ... in order with unique ids', () => {
    expect(SECTIONS.map((s) => s.number)).toEqual(SECTIONS.map((_, i) => String(i + 1).padStart(2, '0')));
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(SECTIONS.length);
    expect(SECTIONS[0].id).toBe('overview');
    expect(SECTIONS.at(-1)?.id).toBe('contact');
  });
});

describe('profile stats', () => {
  it('count the projects that are really listed', () => {
    const stat = PROFILE.stats.find((s) => s.lines.join(' ') === 'Live web apps & client builds');
    expect(stat?.value).toBe(String(projects.length));
  });

  // The two tiles sit side by side; equal line counts keep them the same height.
  it('label every tile in the same number of short lines', () => {
    expect(PROFILE.stats.map((s) => s.lines.join(' '))).toEqual([
      'Aspiring Junior Frontend Developer',
      'Live web apps & client builds',
    ]);
    for (const stat of PROFILE.stats) {
      expect(stat.lines).toHaveLength(3);
      for (const line of stat.lines) expect(line.length).toBeLessThanOrEqual(15);
    }
  });
});

describe('social links', () => {
  it('points at the Instagram and Facebook profiles', () => {
    expect(PROFILE.links.instagram).toBe('https://www.instagram.com/Esmering.doy');
    expect(PROFILE.links.facebook).toBe(
      'https://www.facebook.com/people/Rondether-Gonzales/pfbid0kM2XLNwyAZEEXijANsZ6kRbSYJJu7AoNivCc4HQVhZGowrnnF715fBH7SEs6aEVWl/',
    );
  });

  it('are all secure web addresses', () => {
    for (const href of Object.values(PROFILE.links)) expect(href.startsWith('https://')).toBe(true);
  });
});
