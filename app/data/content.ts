import { caseStudyHref, FEATURED_TITLES, ORDERED_PROJECTS } from './case-studies';
import { projects } from './projects';

export const RESUME_HREF = '/cv.pdf';

export const SERVICES = [
  {
    number: '01',
    name: 'Frontend Development',
    points: ['React, Next.js & TypeScript builds', 'Fast, accessible interfaces', 'Code structured to grow with you'],
  },
  {
    number: '02',
    name: 'Responsive Web Design',
    points: ['Small phones to ultra-wide monitors', 'Careful spacing & typography', 'Touch-friendly controls'],
  },
  {
    number: '03',
    name: 'UI/UX Design',
    points: ['Clear user flows', 'Polished visual systems', 'Rough ideas into usable interfaces'],
  },
  {
    number: '04',
    name: 'Web Animation',
    points: ['Scroll-driven motion', 'Micro-interactions with personality', 'Smooth, without slowing the site'],
  },
  {
    number: '05',
    name: 'Full-Stack Web Apps',
    points: ['Authentication, databases & dashboards', 'Booking systems & storefronts', 'Internal tools for teams'],
  },
  {
    number: '06',
    name: 'Hosting & Site Maintenance',
    points: ['cPanel, DNS & SSL setup', 'Email troubleshooting & backups', 'Ongoing WordPress upkeep'],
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

// Views for the case-study pages, main view first, then a pair or none. Every
// main view is a 1440x900 capture, the shape of the frame on that page, so the
// screenshot is neither cut off at the sides nor stretched. A featured project
// without an entry here uses its three views from the home page.
const CASE_SHOTS: Record<string, Shot[]> = {
  'AiCon Clothing': [
    { src: '/projects/aicon-1.jpg' },
    { src: '/projects/aicon-2.jpg', position: 'center' },
    { src: '/projects/aicon-3.jpg', position: 'center' },
  ],
  'Vicoy Photography': [
    { src: '/projects/vicoy-1.jpg' },
    { src: '/projects/vicoy-2.jpg' },
    { src: '/projects/vicoy-3.jpg' },
  ],
  'Federation Cooperatives': [
    { src: '/projects/fonus-1.jpg' },
    { src: '/projects/fonus-2.jpg' },
    { src: '/projects/fonus-3.jpg' },
  ],
  // The two apps below sit behind a login, so the sign-in screen is the only public view.
  'Grading System for SHS': [{ src: '/projects/grading-1.jpg' }],
  'Codigo Clothing Apparel': [
    { src: '/projects/codigo-1.jpg' },
    { src: '/projects/codigo-2.jpg' },
    { src: '/projects/codigo-3.jpg' },
  ],
  'Ridge Theory CRM': [{ src: '/projects/crm-1.jpg' }],
};

/** The views a project's case-study page shows: one main view and a pair of further ones, or none. */
export function caseStudyShots(title: string): { main: Shot; more: Shot[] } {
  const own = CASE_SHOTS[title];
  if (own) return { main: own[0], more: own.length >= 3 ? own.slice(1, 3) : [] };
  const featured = FEATURED_SHOTS[title];
  if (featured) return { main: featured[2], more: [featured[0], featured[1]] };
  const project = projects.find((item) => item.title === title);
  return { main: { src: project?.image ?? '', position: 'center top' }, more: [] };
}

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
