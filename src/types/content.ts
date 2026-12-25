export type RoutePath =
  | '/'
  | '/about'
  | '/events'
  | '/projects'
  | '/team'
  | '/achievements'
  | '/gallery'
  | '/join';

export interface NavItem {
  label: string;
  to: RoutePath;
}

export interface FooterColumn {
  heading: string;
  links: {
    label: string;
    to: RoutePath;
    highlight?: boolean;
  }[];
}

export interface ClubStats {
  activeMembers: number | null;
  eventsHosted: number | null;
  shippedProjects: number | null;
  establishedYear: string | null;
  isPlaceholder: boolean;
}

export interface SiteConfig {
  clubName: string;
  shortName: string;
  tagline: string;
  institution: string;
  city: string;
  coordinates: string;
  establishedLabel: string;
  copyrightYear: number;
  footerDescription: string;
  officialEmail: string | null;
  instagramUrl: string | null;
  linkedinUrl: string | null;
  registrationUrl: string | null;
  recruitmentStatus: 'open' | 'closed' | 'upcoming' | null;
  stats: ClubStats;
}

export interface HeroContent {
  eyebrow: string;
  headlineLines: [string, string, string];
  subheadline: string;
  primaryCta: {
    label: string;
    to: RoutePath;
  };
  secondaryCta: {
    label: string;
    to: RoutePath;
  };
  shieldAnnotationTop: string;
  shieldAnnotationBottom: string;
  shieldImageSrc: string;
  shieldImageAlt: string;
}

export interface ClubTrack {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  accent: 'primary' | 'cyan' | 'lime';
  icon: 'zap' | 'terminal' | 'layers' | 'network';
  span: 'wide' | 'narrow';
}

export type EventCategory =
  | 'community'
  | 'gaming'
  | 'tech'
  | 'hackathons'
  | 'codejam'
  | 'competitions'
  | 'workshops'
  | 'seminars';

export type EventStatus = 'upcoming' | 'ongoing' | 'completed';

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  status: EventStatus | null;
  dateISO: string | null;
  dateLabel: string | null;
  venue: string | null;
  summary: string;
  outcomeSummary?: string | null;
  imageSrc: string | null;
  registrationUrl: string | null;
  isArchive?: boolean;
  isPlaceholder: boolean;
}

export type ProjectCategory =
  | 'web'
  | 'ai'
  | 'mobile'
  | 'devtools'
  | 'opensource'
  | 'other';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  cohort: string | null;
  summary: string;
  problemStatement: string | null;
  engineeringSolution: string | null;
  architectureNote?: string | null;
  keyCapabilities?: string[];
  techStack: string[];
  contributors: string[];
  githubUrl: string | null;
  liveDemoUrl: string | null;
  imageSrc: string | null;
  featured: boolean;
  isPlaceholder: boolean;
}

export interface TimelineMilestone {
  portraits?: { src: string; name: string }[];
  imageAlt?: string;
  id: string;
  yearLabel: string | null;
  phaseLabel: string;
  title: string;
  description: string;
  accent: 'primary' | 'cyan' | 'lime';
  imageSrc: string | null;
  isPlaceholder: boolean;
}

export interface ClubValue {
  index: string;
  title: string;
  description: string;
  accent: 'primary' | 'cyan' | 'lime';
}

export type TeamTrack = 'core' | 'technical' | 'events' | 'other' | 'media' | 'management';

export interface TeamMember {
  bio?: string | null;
  id: string;
  name: string;
  role: string;
  department: string | null;
  track: TeamTrack | 'faculty' | 'leadership';
  portraitSrc: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  profileUrl?: string | null;
  isPlaceholder: boolean;
}

export type AchievementCategory =
  | 'hackathons'
  | 'competitions'
  | 'recognitions'
  | 'certificates';

export interface AchievementItem {
  id: string;
  title: string;
  category: AchievementCategory;
  award: string;
  year: string | null;
  credits: string;
  summary: string;
  imageSrc: string | null;
  certificateUrl?: string | null;
  tier?: 'hall-of-fame' | 'archive';
  featured?: boolean;
  isPlaceholder: boolean;
}

export type GalleryCategory =
  | 'hackathons'
  | 'codejam'
  | 'competitions'
  | 'workshops'
  | 'seminars'
  | 'community';

export interface GalleryItem {
  id: string;
  caption: string;
  category: GalleryCategory;
  dateLabel: string | null;
  imageSrc: string | null;
  aspect: '16/10' | '4/3' | '21/9' | 'portrait';
  collectionId?: string;
  isPlaceholder: boolean;
}

export interface GalleryCollection {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  accent: 'primary' | 'cyan' | 'lime';
  dateLabel: string | null;
  photoCount: number | null;
  coverSrc: string | null;
  previewSrcs: string[];
  isPlaceholder: boolean;
}

export interface MembershipBenefit {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  accent: 'primary' | 'cyan' | 'lime';
  icon: 'terminal' | 'bolt' | 'groups' | 'explore' | 'architecture' | 'diversity';
  span: 'wide' | 'narrow' | 'half';
}

export interface OnboardingStep {
  id: string;
  stepNumber: string;
  milestoneLabel: string;
  title: string;
  description: string;
  accent: 'primary' | 'cyan' | 'lime';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isPlaceholder: boolean;
}
