import type { RoutePath } from '../types/content.ts';

export type TerminalCommandCategory = 'help' | 'identity' | 'info';

export type TerminalCommandName =
  | 'help'
  | 'whoami'
  | 'about'
  | 'events'
  | 'projects'
  | 'team'
  | 'achievements'
  | 'gallery'
  | 'join'
  | 'clear';

export interface TerminalCommandSpec {
  command: TerminalCommandName;
  category?: TerminalCommandCategory;
  summary: string;
  lines: string[];
  link?: {
    label: string;
    to: RoutePath;
  };
}

export const suggestedTerminalCommands: TerminalCommandName[] = [
  'help',
  'whoami',
  'about',
  'events',
  'projects',
  'team',
  'achievements',
  'gallery',
  'join',
  'clear',
];

export const terminalCommandRegistry: Record<
  Exclude<TerminalCommandName, 'clear'>,
  TerminalCommandSpec
> = {
  help: {
    command: 'help',
    category: 'help',
    summary: 'list available shell commands',
    lines: [
      "Coder's Hub DSPMU Interactive Shell — Available Commands:",
      'help         — list available shell commands',
      'whoami       — display collective identity & campus coordinates',
      'about        — club mission, values & DSPMU context',
      'events       — hackathons, CodeJams & technical workshops',
      'projects     — campus engineering repositories & builds',
      'team         — faculty mentors, leads & student builders',
      'achievements — recorded hackathon & contest milestones',
      'gallery      — campus moments & curated event archives',
      'join         — membership onboarding & official channels',
      'open <route> — navigate directly (e.g. "open events", "open join")',
      'clear        — clear terminal buffer',
    ],
  },
  whoami: {
    command: 'whoami',
    category: 'identity',
    summary: 'display collective identity',
    lines: [
      "codershub@dspmu — Coder's Hub DSPMU (The Developer Collective).",
      'Institution: Dr. Shyama Prasad Mukherjee University, Ranchi (23.38° N · 85.32° E).',
      'Focus: Student-led software engineering, hackathons, competitive programming, and open source.',
    ],
    link: { label: 'Explore About Us', to: '/about' },
  },
  about: {
    command: 'about',
    category: 'identity',
    summary: 'club mission & university context',
    lines: [
      'Built by students. Driven by curiosity.',
      'Four core tracks: Build Sprints, Competitive Programming, Peer Workshops, and Collaborative Software Engineering.',
    ],
    link: { label: 'Open /about', to: '/about' },
  },
  events: {
    command: 'events',
    summary: 'upcoming hackathons & CodeJams',
    lines: [
      '[Events Index] — Campus hackathons, CodeJam rounds, workshops, and technical seminars.',
      'Official event dates and registration links are published when confirmed by the club.',
    ],
    link: { label: 'Open /events', to: '/events' },
  },
  projects: {
    command: 'projects',
    summary: 'campus engineering repositories',
    lines: [
      '[Projects Lab] — Student-built web applications, developer tools, AI pipelines, and open-source builds.',
      'Repository links and live demos appear as verified team builds are onboarded.',
    ],
    link: { label: 'Open /projects', to: '/projects' },
  },
  team: {
    command: 'team',
    summary: 'core maintainers & leads',
    lines: [
      '[Collective Roster] — Faculty coordinators, student leadership, technical team, and event operations.',
      'Verified member profiles and links are maintained in the team directory.',
    ],
    link: { label: 'Open /team', to: '/team' },
  },
  achievements: {
    command: 'achievements',
    summary: 'recorded milestones & wins',
    lines: [
      '[Legacy Archive] — Hackathon placements, competitive programming rankings, and club recognitions.',
    ],
    link: { label: 'Open /achievements', to: '/achievements' },
  },
  gallery: {
    command: 'gallery',
    summary: 'campus moments & archives',
    lines: [
      '[Through the Lens] — Curated photography from build nights, CodeJams, workshops, and campus meetups.',
    ],
    link: { label: 'Open /gallery', to: '/gallery' },
  },
  join: {
    command: 'join',
    summary: 'membership application status',
    lines: [
      "[Membership Gateway] — Open to DSPMU students across departments who want to learn, build, and collaborate.",
      'Check recruitment availability, onboarding steps, and FAQs on the Join Us page.',
    ],
    link: { label: 'Open /join', to: '/join' },
  },
};

export const openRouteAliases: Record<string, RoutePath> = {
  home: '/',
  '/': '/',
  about: '/about',
  '/about': '/about',
  events: '/events',
  '/events': '/events',
  projects: '/projects',
  '/projects': '/projects',
  team: '/team',
  '/team': '/team',
  achievements: '/achievements',
  '/achievements': '/achievements',
  gallery: '/gallery',
  '/gallery': '/gallery',
  join: '/join',
  '/join': '/join',
};
