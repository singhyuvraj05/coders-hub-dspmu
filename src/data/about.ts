import { founders } from './team.ts';
import type { ClubValue, TimelineMilestone } from '@/types/content';

export const aboutHeroContent = {
  eyebrow: 'ABOUT // THE COLLECTIVE',
  titleTop: 'More than a club.',
  titleAccent: 'A collective of builders.',
  description:
    "Coder's Hub DSPMU unites curious students, engineers, and designers to learn in public, ship real software, and elevate technical culture across campus.",
  mediaCaptionLeft: 'DSPMU // STUDENT DEVELOPERS',
  mediaCaptionRight: 'COLLECTIVE ARCHIVE',
  communityImageSrc: '/media/gallery/activity-42.webp',
  communityImageAlt: 'Students assemble a newspaper structure beside the Coder’s Hub DSPMU banner.',
  activityPhotos: [
    {
      "src": "/media/gallery/activity-43.webp",
      "alt": "Students roll newspaper sheets at two classroom tables."
    },
    {
      "src": "/media/gallery/activity-44.webp",
      "alt": "Students discuss a stack of books on a paper structure."
    }
  ] as const,
};

export const aboutPurposeContent = {
  eyebrow: 'PURPOSE // DIRECTION',
  title: 'What drives us.',
  rightLabel: 'MISSION & VISION',
  mission: {
    eyebrow: '01 // MISSION',
    title: 'Our Mission',
    sublabel: 'ACTION & PRACTICE',
    statement:
      'Cultivating an ambitious engineering culture at DSPMU where students bridge classroom theory and real-world software through peer mentorship, hackathons, and open-source collaboration.',
    isPlaceholder: true,
  },
  vision: {
    eyebrow: '02 // VISION',
    title: 'Our Vision',
    sublabel: 'LONG-TERM HORIZON',
    statement:
      "Establishing Coder's Hub DSPMU as a lasting launchpad for student builders, problem solvers, and technical leaders contributing beyond campus boundaries.",
    isPlaceholder: true,
  },
};

export const aboutValuesContent = {
  eyebrow: 'CULTURE // CORE VALUES',
  title: 'Built on curiosity. Powered by collaboration.',
  values: [
    {
      index: '01',
      title: 'Curiosity',
      description:
        'Asking how systems work under the hood and exploring unfamiliar domains without fear of breaking things.',
      accent: 'primary',
    },
    {
      index: '02',
      title: 'Collaboration',
      description:
        'Pairing across skill levels so beginners ship alongside experienced builders through code reviews and sprints.',
      accent: 'cyan',
    },
    {
      index: '03',
      title: 'Innovation',
      description:
        'Turning campus problems and experimental prototypes into resilient, thoughtfully engineered products.',
      accent: 'lime',
    },
    {
      index: '04',
      title: 'Continuous Learning',
      description:
        'Treating every contest, post-mortem, and technical seminar as a compound step in engineering craft.',
      accent: 'primary',
    },
  ] satisfies ClubValue[],
};

export const clubJourneyMilestones: TimelineMilestone[] = [
  {
    id: 'foundation',
    yearLabel: '2025',
    phaseLabel: 'FOUNDATION',
    title: 'Six students start Coder’s Hub',
    description:
      'At Dr. Shyama Prasad Mukherjee University in Ranchi, six founders brought students together to write code and learn from one another.',
    accent: 'primary',
    portraits: founders.flatMap(({ portraitSrc, name }) =>
      portraitSrc ? [{ src: portraitSrc, name }] : []
    ),
    imageSrc: null,
    isPlaceholder: false,
  },
  {
    id: 'expansion',
    yearLabel: '2025',
    phaseLabel: 'CAMPUS EVENTS',
    title: 'DevSpark 2025',
    description:
      'A speaker took the floor in a packed lecture hall at DSPMU. The event album includes a group portrait from the front of the room.',
    accent: 'cyan',
    imageSrc: '/media/gallery/devspark-group.webp',
    imageAlt: 'Six people pose together at DevSpark 2025.',
    isPlaceholder: false,
  },
  {
    id: 'collective',
    yearLabel: '24 OCT 2026',
    phaseLabel: 'OPEN SOURCE',
    title: 'Hacktoberfest 2026',
    description:
      'Coder’s Hub brought Hacktoberfest to campus. Students shared the microphone, gathered around a laptop and laid out stickers for the event.',
    accent: 'lime',
    imageSrc: '/media/gallery/hacktoberfest-team.webp',
    imageAlt: 'Five Hacktoberfest participants gathered behind a laptop in a lecture hall.',
    isPlaceholder: false,
  },
];
