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

export const MARQUEE_IMAGES = projects.map((project) => ({
  src: project.image,
  alt: `${project.title} screenshot`,
}));

export interface Shot {
  src: string;
  /** CSS object-position, used to show a different part of the same screenshot. */
  position?: string;
}

export interface FeaturedProject {
  number: string;
  category: string;
  name: string;
  link: string;
  images: [Shot, Shot, Shot];
}

const FEATURED_TITLES = ['Byahero Motors E-Vehicle', 'AiCon Clothing', 'Graphicmate Enterprise'];

export const FEATURED: FeaturedProject[] = FEATURED_TITLES.map((title, index) => {
  const project = projects.find((item) => item.title === title);
  if (!project) throw new Error(`Featured project not found: ${title}`);
  return {
    number: String(index + 1).padStart(2, '0'),
    category: project.category,
    name: project.title,
    link: project.link ?? '#',
    images: [
      { src: project.image, position: 'left top' },
      { src: project.image, position: 'right bottom' },
      { src: project.image, position: 'center top' },
    ],
  };
});
