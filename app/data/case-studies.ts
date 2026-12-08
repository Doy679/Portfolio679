import { slugify } from '../lib/slug';
import { projects, type Project } from './projects';

export interface CaseStudy {
  slug: string;
  project: Project;
}

/** Projects shown as large cards, in the order they appear. */
export const FEATURED_TITLES = [
  'Byahero Motors E-Vehicle',
  'AiCon Clothing',
  'Graphicmate Enterprise',
  'Capital Home Mortgage',
  'Red River Modular Homes',
];

/** Every project in the order the site lists them: the featured ones first, then the rest. */
export const ORDERED_PROJECTS: Project[] = [
  ...FEATURED_TITLES.flatMap((title) => projects.filter((project) => project.title === title)),
  ...projects.filter((project) => !FEATURED_TITLES.includes(project.title)),
];

/** Every project that has a write-up. A project without one is listed on the site but gets no page. */
export const CASE_STUDIES: CaseStudy[] = ORDERED_PROJECTS
  .filter((project) => project.problem || project.solution)
  .map((project) => ({ slug: slugify(project.title), project }));

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}

/** The case study after this one, wrapping round to the first. */
export function nextCaseStudy(slug: string): CaseStudy | undefined {
  const index = CASE_STUDIES.findIndex((study) => study.slug === slug);
  if (index < 0) return undefined;
  return CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
}

/** Where a project's case study lives, if it has one. */
export function caseStudyHref(title: string): string | undefined {
  const study = CASE_STUDIES.find((item) => item.project.title === title);
  return study ? `/projects/${study.slug}` : undefined;
}
