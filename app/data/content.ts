import { projects } from './projects';

export const NAV = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

export const RESUME_HREF = '/cv.pdf';

export const TAGLINE = 'a frontend developer driven by crafting fast and unforgettable web experiences';

export const ABOUT_TEXT =
  "With a degree in information technology and a deep curiosity for the web, I focus on responsive interfaces, smooth interactions, and user experience. I truly enjoy bridging great design with solid engineering to build products that solve real problems. Let's build something incredible together!";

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
];

/** Every project, for the moving gallery. Each tile links to the live site. */
export const MARQUEE_IMAGES = projects.map((project) => ({
  src: project.image,
  title: project.title,
  href: project.link,
}));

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
  images: [Shot, Shot, Shot];
}

// Each featured project: two smaller views on the left, one main view on the right.
const FEATURED_SHOTS: Record<string, [Shot, Shot, Shot]> = {
  'Byahero Motors E-Vehicle': [
    { src: '/projects/byahero-2.jpg', position: 'right center' },
    { src: '/projects/byahero-3.jpg', position: 'center bottom' },
    { src: '/ByaheroMotors.webp', position: 'center' },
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
};

export const FEATURED: FeaturedProject[] = Object.entries(FEATURED_SHOTS).map(([title, images], index) => {
  const project = projects.find((item) => item.title === title);
  if (!project) throw new Error(`Featured project not found: ${title}`);
  return {
    number: String(index + 1).padStart(2, '0'),
    category: project.category ?? 'Web',
    name: project.title,
    link: project.link ?? '#',
    images,
  };
});
