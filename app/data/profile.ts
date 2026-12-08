import { siteConfig } from '../config/site';
import { projects } from './projects';

export const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
].map((section, index) => ({ ...section, number: String(index + 1).padStart(2, '0') }));

export type Section = (typeof SECTIONS)[number];

export const PROFILE = {
  name: siteConfig.name,
  shortName: 'Ron Gonzales',
  // "Ron" is how people know them; the rest of the first name is set dimmer.
  nameParts: { strong: 'Ron', soft: 'dether', last: 'Gonzales' },
  role: 'Frontend Developer & IT Web Systems',
  sidebarRole: 'Frontend Developer',
  location: 'Mandaue City, Cebu, Philippines',
  city: 'Cebu',
  tagline: 'I build fast, clean interfaces, and I keep the servers behind them running.',
  focus: ['React', 'Next.js', 'TypeScript', 'cPanel', 'DNS', 'SSL'],
  availability: 'Available for work',
  // The graduation year with the role they are going for, and the projects listed on this site.
  // Each label is set in the same three lines so the two tiles stay the same height.
  stats: [
    { value: '2026', lines: ['Aspiring Junior', 'Frontend', 'Developer'] },
    { value: String(projects.length), lines: ['Live web apps', '& client', 'builds'] },
  ],
  links: siteConfig.links,
};
