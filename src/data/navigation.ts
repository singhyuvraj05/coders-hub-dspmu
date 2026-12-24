import type { FooterColumn, NavItem } from '@/types/content';

export const primaryNavItems: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Events', to: '/events' },
  { label: 'Projects', to: '/projects' },
  { label: 'Team', to: '/team' },
  { label: 'Achievements', to: '/achievements' },
  { label: 'Gallery', to: '/gallery' },
];

export const footerColumns: FooterColumn[] = [
  {
    heading: 'EXPLORE',
    links: [
      { label: 'Home', to: '/' },
      { label: 'About Us', to: '/about' },
      { label: 'Events', to: '/events' },
      { label: 'Projects', to: '/projects' },
    ],
  },
  {
    heading: 'COMMUNITY',
    links: [
      { label: 'Our Team', to: '/team' },
      { label: 'Achievements', to: '/achievements' },
      { label: 'Gallery', to: '/gallery' },
      { label: 'Join Us', to: '/join', highlight: true },
    ],
  },
];
