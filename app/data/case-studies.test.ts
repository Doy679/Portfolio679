import { describe, expect, it } from 'vitest';
import { CASE_STUDIES, caseStudyHref, getCaseStudy, nextCaseStudy } from './case-studies';
import { PROJECT_CARDS } from './content';
import { FEATURED } from './content';
import { projects } from './projects';

describe('case studies', () => {
  it('exist only for projects that have a write-up', () => {
    const titles = CASE_STUDIES.map((study) => study.project.title);
    expect(titles).toContain('Capital Home Mortgage');
    expect(titles).toContain('Byahero Motors E-Vehicle');
    expect(titles).toContain('Red River Modular Homes');
    for (const study of CASE_STUDIES) {
      expect(study.project.problem ?? study.project.solution).toBeTruthy();
    }
  });

  it('have unique, URL-safe slugs', () => {
    const slugs = CASE_STUDIES.map((study) => study.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('can be looked up by slug, and unknown slugs find nothing', () => {
    expect(getCaseStudy('aicon-clothing')?.project.title).toBe('AiCon Clothing');
    expect(getCaseStudy('nope')).toBeUndefined();
    expect(getCaseStudy('red-river-modular-homes')?.project.title).toBe('Red River Modular Homes');
  });

  it('link each one to the next, wrapping at the end', () => {
    const last = CASE_STUDIES[CASE_STUDIES.length - 1];
    expect(nextCaseStudy(CASE_STUDIES[0].slug)).toBe(CASE_STUDIES[1]);
    expect(nextCaseStudy(last.slug)).toBe(CASE_STUDIES[0]);
  });

  it('give a link for a project with a write-up and none for an unknown one', () => {
    expect(caseStudyHref('Capital Home Mortgage')).toBe('/projects/capital-home-mortgage');
    expect(caseStudyHref('Red River Modular Homes')).toBe('/projects/red-river-modular-homes');
    expect(caseStudyHref('No Such Project')).toBeUndefined();
  });
});

describe('featured cards', () => {
  it('carry the case-study link when there is one', () => {
    const byName = Object.fromEntries(FEATURED.map((card) => [card.name, card]));
    expect(byName['Graphicmate Enterprise'].caseStudy).toBe('/projects/graphicmate-enterprise');
    expect(byName['Red River Modular Homes'].caseStudy).toBe('/projects/red-river-modular-homes');
  });

  it('label the two client sites as web design and development', () => {
    const byName = Object.fromEntries(FEATURED.map((card) => [card.name, card]));
    expect(byName['Capital Home Mortgage'].category).toBe('Web Design & Development');
    expect(byName['Red River Modular Homes'].category).toBe('Web Design & Development');
  });
});

describe('project copy', () => {
  it('makes no numeric claims that cannot be backed up', () => {
    const text = JSON.stringify(projects);
    for (const claim of [/100%/, /40%/, /99\.9%/, /15 hours/, /sub-1s/, /1-second/, /thousands/i]) {
      expect(text).not.toMatch(claim);
    }
  });

  it('runs in the same order as the project list on the home page', () => {
    const listed = PROJECT_CARDS.filter((card) => card.caseStudy).map((card) => card.caseStudy);
    expect(CASE_STUDIES.map((study) => `/projects/${study.slug}`)).toEqual(listed);
  });
});
