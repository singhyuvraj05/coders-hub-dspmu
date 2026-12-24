import type { ClubTrack } from '@/types/content';
import type { HeroContent } from '@/types/content';

export const homeHeroContent: HeroContent = {
  eyebrow: 'THE STUDENT DEVELOPER COMMUNITY',
  headlineLines: ['Code.', 'Create.', 'Conquer.'],
  subheadline:
    'Where curiosity becomes code, ideas become innovations, and students become builders.',
  primaryCta: {
    label: 'Explore the Hub',
    to: '/about',
  },
  secondaryCta: {
    label: 'Our Events',
    to: '/events',
  },
  shieldAnnotationTop: 'CORE // DEVELOPER SHIELD',
  shieldAnnotationBottom: 'THE DEVELOPER COLLECTIVE',
  shieldImageSrc: '/assets/shield/developer-core-poster.png',
  shieldImageAlt:
    "Three-dimensional brushed titanium Coder's Hub DSPMU shield with emerald emissive edges, cyan rim lighting, and orbital rings",
};

export const homeIntroContent = {
  eyebrow: '01 // COLLECTIVE INTRODUCTION',
  headlineTop: 'Built by students.',
  headlineAccent: 'Driven by curiosity.',
  description:
    "Coder's Hub DSPMU is a student-led engineering collective where curiosity turns into shipped software, algorithmic rigor, and collaborative campus culture.",
  institutionLabel: 'INSTITUTION',
  ctaLabel: 'About Us',
  ctaTo: '/about' as const,
};

export const clubTracks: ClubTrack[] = [
  {
    id: 'sprints',
    eyebrow: 'SPRINTS // PROTOTYPING',
    title: 'Hackathons and Build Sprints',
    description:
      'Time-boxed engineering challenges where student teams architect, build, and ship functional software from zero to demo under real deadlines.',
    accent: 'primary',
    icon: 'zap',
    span: 'wide',
  },
  {
    id: 'algorithms',
    eyebrow: 'ALGORITHMS // DSA',
    title: 'Competitive Programming & CodeJam',
    description:
      'Structured problem-solving contests, algorithmic drills, and campus CodeJam rounds sharpening speed and precision.',
    accent: 'cyan',
    icon: 'terminal',
    span: 'narrow',
  },
  {
    id: 'workshops',
    eyebrow: 'PEER SESSIONS // LABS',
    title: 'Workshops and Technical Seminars',
    description:
      'Hands-on deep dives into systems, modern web architecture, cloud tooling, and applied AI led by seniors and alumni.',
    accent: 'lime',
    icon: 'layers',
    span: 'narrow',
  },
  {
    id: 'engineering',
    eyebrow: 'OPEN SOURCE // SYSTEMS',
    title: 'Collaborative Software Engineering',
    description:
      'Long-horizon team repositories practicing real-world code review, CI/CD workflows, and production architecture for campus and open source.',
    accent: 'primary',
    icon: 'network',
    span: 'wide',
  },
];

export const closingCtaContent = {
  eyebrow: '09 // JOIN THE COLLECTIVE',
  title: 'Ready to build with us?',
  description:
    'Bring your curiosity. Find your community. Build something that matters.',
  primaryCtaLabel: "Join Coder's Hub",
  primaryCtaTo: '/join' as const,
};
