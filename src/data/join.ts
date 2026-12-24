import type {
  FaqItem,
  MembershipBenefit,
  OnboardingStep,
  SiteConfig,
} from '@/types/content';

export const membershipBenefits: MembershipBenefit[] = [
  {
    id: 'benefit-1',
    eyebrow: '01 // APPLIED CRAFT',
    title: 'Learn through real-world projects',
    description:
      'Move beyond textbook exercises by designing, architecting, and shipping campus software, open-source tools, and team prototypes.',
    accent: 'primary',
    icon: 'terminal',
    span: 'wide',
  },
  {
    id: 'benefit-2',
    eyebrow: '02 // ARENA',
    title: 'Participate in hackathons and competitions',
    description:
      'Form agile squads for CodeJams, inter-college hackathons, and algorithmic challenges.',
    accent: 'cyan',
    icon: 'bolt',
    span: 'narrow',
  },
  {
    id: 'benefit-3',
    eyebrow: '03 // NETWORK',
    title: 'Collaborate with passionate developers',
    description:
      'Pair-program with peers, exchange code reviews, and find teammates who share your drive.',
    accent: 'primary',
    icon: 'groups',
    span: 'narrow',
  },
  {
    id: 'benefit-4',
    eyebrow: '04 // EXPLORATION',
    title: 'Discover new technologies',
    description:
      'Explore modern web engineering, systems programming, AI tooling, and cloud infrastructure through hands-on workshops.',
    accent: 'lime',
    icon: 'explore',
    span: 'wide',
  },
  {
    id: 'benefit-5',
    eyebrow: '05 // OWNERSHIP',
    title: 'Build leadership and teamwork skills',
    description:
      'Lead technical tracks, mentor incoming students, and coordinate club-wide engineering initiatives.',
    accent: 'primary',
    icon: 'architecture',
    span: 'half',
  },
  {
    id: 'benefit-6',
    eyebrow: '06 // CONTINUITY',
    title: 'Grow alongside a supportive technical community',
    description:
      'Ask questions openly, debug together, and progress at your own pace within an encouraging peer culture.',
    accent: 'cyan',
    icon: 'diversity',
    span: 'half',
  },
];

export const onboardingSteps: OnboardingStep[] = [
  {
    id: 'step-1',
    stepNumber: '01',
    milestoneLabel: 'MILESTONE 01',
    title: 'Discover the Collective',
    description:
      'Explore our active tracks, project showcases, and campus event formats to see where your curiosity fits.',
    accent: 'primary',
  },
  {
    id: 'step-2',
    stepNumber: '02',
    milestoneLabel: 'MILESTONE 02',
    title: 'Apply through Official Registration',
    description:
      'Submit your details through the official registration portal once an active DSPMU recruitment window is published.',
    accent: 'primary',
  },
  {
    id: 'step-3',
    stepNumber: '03',
    milestoneLabel: 'MILESTONE 03',
    title: 'Connect with the Community',
    description:
      'Attend the orientation session, meet student leads and mentors, and join verified club communication channels.',
    accent: 'cyan',
  },
  {
    id: 'step-4',
    stepNumber: '04',
    milestoneLabel: 'MILESTONE 04',
    title: 'Start Building',
    description:
      'Pick a workshop track, collaborate with a project squad, or enter your first campus hackathon or CodeJam.',
    accent: 'lime',
  },
];

export interface RecruitmentStateDetail {
  badgeText: string;
  cycleText: string;
  body: string;
  accent: 'primary' | 'muted' | 'cyan';
}

export function getVerifiedRecruitmentStatus(
  status: SiteConfig['recruitmentStatus']
): RecruitmentStateDetail {
  switch (status) {
    case 'open':
      return {
        badgeText: 'REGISTRATIONS OPEN',
        cycleText: 'VERIFIED STATUS',
        body: "Membership applications are currently open through the verified Coder's Hub DSPMU registration channel.",
        accent: 'primary',
      };
    case 'closed':
      return {
        badgeText: 'REGISTRATIONS CLOSED',
        cycleText: 'NEXT CYCLE TBD',
        body: 'The current intake window has concluded. Students can continue attending open campus workshops and follow verified channels for the next cycle.',
        accent: 'muted',
      };
    case 'upcoming':
    case null:
    default:
      return {
        badgeText: 'ANNOUNCEMENT PENDING',
        cycleText: 'AWAITING SCHEDULE',
        body: 'Official recruitment dates and intake instructions have not been published yet. Follow verified club channels for campus announcements.',
        accent: 'cyan',
      };
  }
}

export const joinFaqs: FaqItem[] = [
  {
    id: 'faq-1',
    question: "Who can join Coder's Hub DSPMU?",
    answer:
      'Eligibility guidance pending official verification — intended for students enrolled at Dr. Shyama Prasad Mukherjee University, Ranchi across departments and semesters who want to learn, build, and collaborate.',
    isPlaceholder: true,
  },
  {
    id: 'faq-2',
    question: 'Do I need prior coding experience?',
    answer:
      'Guidance pending official verification — learners from introductory levels through experienced student developers are encouraged to explore workshops, peer mentorship, and project tracks.',
    isPlaceholder: true,
  },
  {
    id: 'faq-3',
    question: 'How do registrations work?',
    answer:
      'Applications are accepted only through an official external registration form published on this page when an active recruitment window opens. There are no unverified on-site form submissions.',
    isPlaceholder: true,
  },
  {
    id: 'faq-4',
    question: 'Are there any membership fees?',
    answer:
      'Official membership policy and fee details (if any) will be stated explicitly alongside the verified registration announcement.',
    isPlaceholder: true,
  },
  {
    id: 'faq-5',
    question: 'What activities can members participate in?',
    answer:
      'Activity calendar pending official release — planned formats include CodeJams, hackathons, hands-on technical workshops, collaborative campus builds, and technical seminars.',
    isPlaceholder: true,
  },
  {
    id: 'faq-6',
    question: 'How can I collaborate with or sponsor the club?',
    answer:
      'Community partners, speakers, and sponsors can reach club coordinators through the verified official email or LinkedIn channel once published in the Connect directory.',
    isPlaceholder: true,
  },
];
