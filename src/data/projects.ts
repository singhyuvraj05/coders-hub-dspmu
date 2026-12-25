import type { ProjectItem } from '@/types/content';
import { clubRepositoryUrl } from './siteConfig.ts';

export const flagshipProject: ProjectItem = {
  id: 'coders-hub-website',
  title: 'Coder’s Hub DSPMU website',
  category: 'web',
  cohort: '2026',
  summary:
    'Meet the team, find a campus event and open its photo album. Students can explore the club on a phone or laptop, all in one place.',
  problemStatement:
    'Where can a new student meet the club and see what happens at its events?',
  engineeringSolution:
    'Each event links directly to its album. Students can also browse member profiles by team.',
  keyCapabilities: [
    'Share a link to a specific album.',
    'Browse photos with the keyboard.',
  ],
  techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Three.js'],
  contributors: ['Yuvraj Singh'],
  githubUrl: clubRepositoryUrl,
  liveDemoUrl: '/',
  imageSrc: '/media/projects/website.webp',
  featured: true,
  isPlaceholder: false,
};

export interface WebsiteView {
  id: 'team' | 'gallery' | 'events';
  title: string;
  summary: string;
  imageSrc: string;
  alt: string;
  action: string;
}

export const websiteViews: WebsiteView[] = [
  {
    id: 'team',
    title: 'Team directory',
    summary: 'Meet the founders and browse the Tech, Media and Management teams.',
    imageSrc: '/media/projects/team.webp',
    alt: 'Member portraits and team filters on the club website.',
    action: 'Meet the team',
  },
  {
    id: 'gallery',
    title: 'Photo albums',
    summary: 'Choose an event, then open a photo to browse the rest of its album.',
    imageSrc: '/media/projects/gallery.webp',
    alt: 'The club gallery filtered to Eklavya Techfest.',
    action: 'Browse the gallery',
  },
  {
    id: 'events',
    title: 'Event recaps',
    summary: 'Read about CodeJam and jump straight to photos from the event.',
    imageSrc: '/media/projects/events.webp',
    alt: 'The CodeJam recap and a photograph of the certificate presentation.',
    action: 'Explore events',
  },
];

export type ViewFilter = 'all' | WebsiteView['id'];
export const viewOptions: { id: ViewFilter; label: string }[] = [
  { id: 'all', label: 'All views' },
  ...websiteViews.map(({ id, title }) => ({ id, label: title })),
];
