// Taken from the owner's CV. Nothing here is estimated.

export interface TimelineItem {
  /** Year it began, for ordering. */
  start: number;
  period: string;
  title: string;
  place: string;
  points?: string[];
}

export const EXPERIENCE: TimelineItem[] = [
  {
    start: 2026,
    period: '2026 — Present',
    title: 'Freelance Web Developer & IT Systems Specialist',
    place: 'Remote · client systems and web development',
    points: [
      'Build and deploy responsive web apps, e-commerce storefronts, and internal dashboards.',
      'WordPress and Elementor development, layout improvements, and ongoing maintenance for client sites.',
      'cPanel administration, DNS configuration, SSL setup, and email server troubleshooting.',
      'Regular backup routines and system checks.',
    ],
  },
  {
    start: 2020,
    period: '2020 — 2022',
    title: 'Encoder & Operations Staff',
    place: 'J&T Express · Mandaue City, Cebu',
    points: ['Encoded logistics shipment records and assisted dispatch workflows.'],
  },
];

export const EDUCATION: TimelineItem[] = [
  {
    start: 2022,
    period: '2022 — 2026',
    title: 'BS Information Technology',
    place: 'Benedicto College · Mandaue City',
    points: ["Dean's Lister, 2023 and 2024."],
  },
  {
    start: 2018,
    period: '2018 — 2020',
    title: 'Senior High School',
    place: 'University of Cebu · Lapu-Lapu and Mandaue',
  },
];

export const STACK = [
  {
    label: 'Frontend',
    items: ['JavaScript (ES6+)', 'TypeScript', 'HTML5 & CSS3', 'React', 'Next.js', 'Angular', 'Tailwind CSS', 'DaisyUI'],
  },
  { label: 'Web apps & data', items: ['Node.js', 'Supabase', 'MySQL', 'RESTful APIs'] },
  {
    label: 'Hosting & servers',
    items: ['cPanel', 'DNS routing', 'SSL', 'SMTP / IMAP email', 'Server backups', 'Vercel', 'Netlify', 'Linux Mint & Bash'],
  },
  { label: 'Design & motion', items: ['UI/UX design', 'Framer Motion', 'GSAP', 'WordPress', 'Elementor'] },
  { label: 'Workflow', items: ['Git & GitHub', 'AI workflow tools'] },
].map((group, index) => ({ ...group, number: String(index + 1).padStart(2, '0') }));
