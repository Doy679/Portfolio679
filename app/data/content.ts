import { caseStudyHref, FEATURED_TITLES, ORDERED_PROJECTS } from './case-studies';
import { projects } from './projects';

export const RESUME_HREF = '/cv.pdf';

export const SERVICES = [
  {
    number: '01',
    name: 'Frontend Development',
    description:
      'Fast, accessible interfaces built with React, Next.js, and TypeScript, structured so they stay easy to extend as the product grows.',
  },
  {
    number: '02',
    name: 'Responsive Web Design',
    description:
      'Layouts that hold together from small phones to ultra-wide monitors, with careful attention to spacing, typography, and touch.',
  },
  {
    number: '03',
    name: 'UI/UX Design',
    description:
      'Clear user flows and polished visual systems that turn a rough idea into an interface people understand at first glance.',
  },
  {
    number: '04',
    name: 'Web Animation',
    description:
      'Scroll-driven motion and micro-interactions that give a site energy and personality without slowing it down.',
  },
  {
    number: '05',
    name: 'Full-Stack Web Apps',
    description:
      'Complete products with authentication, databases, and dashboards, from booking systems to storefronts and internal tools.',
  },
  {
    number: '06',
    name: 'Hosting & Site Maintenance',
    description:
      'cPanel and DNS setup, SSL, email troubleshooting, backups, and ongoing WordPress upkeep, so a site stays online and current after launch.',
  },
];

export interface Shot {
  src: string;
  /** CSS object-position: which part of the screenshot to keep in view. */
  position?: string;
}

export interface FeaturedProject {
  number: string;
  category: string;
  name: string;
  link: string;
  /** Path of the project's case-study page, when it has one. */
  caseStudy?: string;
  images: [Shot, Shot, Shot];
}

// Each featured project: two smaller views on the left, one main view on the right.
const FEATURED_SHOTS: Record<string, [Shot, Shot, Shot]> = {
  'Byahero Motors E-Vehicle': [
    { src: '/projects/byahero-2.jpg', position: 'right center' },
    { src: '/projects/byahero-3.jpg', position: 'center bottom' },
    { src: '/projects/byahero-1.jpg', position: 'center' },
  ],
  'AiCon Clothing': [
    { src: '/projects/aicon-2.jpg', position: 'center' },
    { src: '/projects/aicon-3.jpg', position: 'center' },
    { src: '/AiconClothing.webp', position: 'center top' },
  ],
  'Graphicmate Enterprise': [
    { src: '/GraphicMate.webp', position: 'left center' },
    { src: '/GraphicMate.webp', position: 'right center' },
    { src: '/projects/graphicmate-1.jpg', position: 'center' },
  ],
  'Capital Home Mortgage': [
    { src: '/projects/capital-home-mortgage-2.jpg', position: 'center' },
    { src: '/projects/capital-home-mortgage-3.jpg', position: 'center top' },
    { src: '/projects/capital-home-mortgage.jpg', position: 'right top' },
  ],
  // Left-anchored crops keep the site's chat pop-up (bottom right) out of frame.
  'Red River Modular Homes': [
    { src: '/projects/red-river-modular-homes-2.jpg', position: 'left top' },
    { src: '/projects/red-river-modular-homes-3.jpg', position: 'left top' },
    { src: '/projects/red-river-modular-homes.jpg', position: 'left top' },
  ],
};

export const FEATURED: FeaturedProject[] = FEATURED_TITLES.map((title, index) => {
  const project = projects.find((item) => item.title === title);
  const images = FEATURED_SHOTS[title];
  if (!project || !images) throw new Error(`Featured project not found: ${title}`);
  return {
    number: String(index + 1).padStart(2, '0'),
    category: project.category ?? 'Website',
    name: project.title,
    link: project.link ?? '#',
    caseStudy: caseStudyHref(project.title),
    images,
  };
});

export interface ProjectCard {
  number: string;
  title: string;
  category: string;
  description: string;
  image: Shot;
  badges: string[];
  link?: string;
  caseStudy?: string;
  /** Shown as a large card with its screenshot; the rest are listed as rows. */
  featured: boolean;
}

/** Every project for the Projects section: the featured ones first, then the rest. */
export const PROJECT_CARDS: ProjectCard[] = ORDERED_PROJECTS.map((project, index) => ({
  number: String(index + 1).padStart(2, '0'),
  title: project.title,
  category: project.category ?? 'Website',
  description: project.description,
  image: FEATURED_SHOTS[project.title]?.[2] ?? { src: project.image, position: 'center top' },
  badges: project.badges ?? [],
  link: project.link,
  caseStudy: caseStudyHref(project.title),
  featured: FEATURED_TITLES.includes(project.title),
}));
