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
    const stat = PROFILE.stats.find((s) => s.label.toLowerCase().includes('project'));
    expect(stat?.value).toBe(String(projects.length));
  });
});
