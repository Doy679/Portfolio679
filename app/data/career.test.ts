import { describe, expect, it } from 'vitest';
import { EDUCATION, EXPERIENCE, STACK } from './career';
import { PROJECT_CARDS, SERVICES } from './content';
import { projects } from './projects';

describe('experience and education', () => {
  it('list the newest entry first', () => {
    for (const list of [EXPERIENCE, EDUCATION]) {
      const starts = list.map((item) => item.start);
      expect(starts).toEqual([...starts].sort((a, b) => b - a));
      expect(list.length).toBeGreaterThan(0);
    }
  });

  it('give every entry a period, a title and a place', () => {
    for (const item of [...EXPERIENCE, ...EDUCATION]) {
      expect(item.period).toMatch(/\d{4}/);
      expect(item.title.length).toBeGreaterThan(3);
      expect(item.place.length).toBeGreaterThan(3);
    }
  });
});

describe('stack', () => {
  it('covers frontend, web apps and data, hosting and servers, and design and motion', () => {
    const labels = STACK.map((group) => group.label.toLowerCase()).join(' | ');
    for (const word of ['frontend', 'data', 'hosting', 'design']) expect(labels).toContain(word);
  });

  it('has no empty group and no tool listed twice', () => {
    const all = STACK.flatMap((group) => group.items);
    expect(new Set(all).size).toBe(all.length);
    for (const group of STACK) expect(group.items.length).toBeGreaterThan(1);
  });
});

describe('services', () => {
  it('are numbered in order and include hosting support', () => {
    expect(SERVICES.map((s) => s.number)).toEqual(SERVICES.map((_, i) => String(i + 1).padStart(2, '0')));
    expect(SERVICES.some((s) => /hosting/i.test(s.name))).toBe(true);
  });

  it('each list three short scope points that fit one line of a card', () => {
    for (const service of SERVICES) {
      expect(service.points).toHaveLength(3);
      expect(new Set(service.points).size).toBe(3);
      for (const point of service.points) {
        expect(point.trim()).toBe(point);
        expect(point.length).toBeGreaterThan(8);
        expect(point.length).toBeLessThanOrEqual(40);
      }
    }
  });
});

describe('project cards', () => {
  it('cover every project once, featured ones first', () => {
    expect(PROJECT_CARDS.map((card) => card.title).sort()).toEqual(projects.map((p) => p.title).sort());
    const firstPlain = PROJECT_CARDS.findIndex((card) => !card.featured);
    expect(PROJECT_CARDS.slice(firstPlain).every((card) => !card.featured)).toBe(true);
    expect(PROJECT_CARDS.filter((card) => card.featured).map((card) => card.title)).toContain('Capital Home Mortgage');
  });

  it('are numbered in display order and link to a case study when one exists', () => {
    expect(PROJECT_CARDS.map((card) => card.number)).toEqual(PROJECT_CARDS.map((_, i) => String(i + 1).padStart(2, '0')));
    expect(PROJECT_CARDS.find((card) => card.title === 'Vicoy Photography')?.caseStudy).toBe(
      '/projects/vicoy-photography',
    );
  });

  it('leave out Brisasolei, which is not their project', () => {
    const everything = JSON.stringify([projects, PROJECT_CARDS]);
    expect(everything).not.toMatch(/brisasolei/i);
  });
});
