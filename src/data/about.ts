import type { ClubValue, TimelineMilestone } from '@/types/content';

export const aboutHeroContent = {
  eyebrow: 'ABOUT // THE COLLECTIVE',
  titleTop: 'More than a club.',
  titleAccent: 'A collective of builders.',
  description:
    "Coder's Hub DSPMU unites curious students, engineers, and designers to learn in public, ship real software, and elevate technical culture across campus.",
  mediaCaptionLeft: 'DSPMU // STUDENT DEVELOPERS',
  mediaCaptionRight: 'COLLECTIVE ARCHIVE',
  communityImageSrc: null as string | null,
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
    yearLabel: null,
    phaseLabel: 'PHASE // FOUNDATION',
    title: 'Founding Chapter Slot',
    description:
      'Reserved for the verified founding story and initial student gatherings at Dr. Shyama Prasad Mukherjee University, Ranchi.',
    accent: 'primary',
    imageSrc: null,
    isPlaceholder: true,
  },
  {
    id: 'expansion',
    yearLabel: null,
    phaseLabel: 'PHASE // EXPANSION',
    title: 'First Campus Initiatives Slot',
    description:
      'Reserved for verified records of early coding contests, technical workshops, and collaborative build sprints.',
    accent: 'cyan',
    imageSrc: null,
    isPlaceholder: true,
  },
  {
    id: 'collective',
    yearLabel: null,
    phaseLabel: 'PHASE // COLLECTIVE',
    title: 'Present Collective Chapter',
    description:
      'Ongoing engineering initiatives, peer study tracks, and the next wave of student builders across campus.',
    accent: 'lime',
    imageSrc: null,
    isPlaceholder: true,
  },
];
