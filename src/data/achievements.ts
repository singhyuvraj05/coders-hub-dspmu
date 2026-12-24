import type { FilterOption } from '@/components/ui/FilterBar';
import type {
  AchievementCategory,
  AchievementItem,
  TimelineMilestone,
} from '@/types/content';

export const achievementFilterOptions: FilterOption<
  'all' | AchievementCategory
>[] = [
  { id: 'all', label: 'All Achievements' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'competitions', label: 'Coding Competitions' },
  { id: 'recognitions', label: 'Student Recognitions' },
  { id: 'certificates', label: 'Awards & Certificates' },
];

export const homeAchievementSlots: AchievementItem[] = [
  {
    id: 'achievement-slot-1',
    title: 'Hackathon Milestone Slot',
    category: 'hackathons',
    award: 'Position pending verification',
    year: null,
    credits: 'Team record pending',
    summary: 'Verified hackathon placement and project recognition record.',
    imageSrc: null,
    isPlaceholder: true,
  },
  {
    id: 'achievement-slot-2',
    title: 'Competitive Programming Milestone Slot',
    category: 'competitions',
    award: 'Rank pending verification',
    year: null,
    credits: 'Contest record pending',
    summary: 'Verified algorithmic contest ranking or finalist citation.',
    imageSrc: null,
    isPlaceholder: true,
  },
  {
    id: 'achievement-slot-3',
    title: 'Club Recognition Milestone Slot',
    category: 'recognitions',
    award: 'Institution / Partner pending',
    year: null,
    credits: 'Collective recognition pending',
    summary: 'Verified university or community technical recognition.',
    imageSrc: null,
    isPlaceholder: true,
  },
];

export const hallOfFameAchievements: AchievementItem[] = [
  {
    id: 'hof-slot-1',
    title: 'Flagship Hackathon Distinction Slot',
    category: 'hackathons',
    award: 'Award / Position Pending Verification',
    year: null,
    credits: 'Winning student squad credits awaiting official verification.',
    summary:
      'Reserved Hall of Fame showcase for a verified competition placement, architectural summary, and official winning team photograph.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'hall-of-fame',
    featured: true,
    isPlaceholder: true,
  },
  {
    id: 'hof-slot-2',
    title: 'Algorithmic Contest Distinction Slot',
    category: 'competitions',
    award: 'Position / Distinction Pending',
    year: null,
    credits: 'Participant credits pending',
    summary:
      'Reserved spotlight for a verified national or regional competitive programming placement earned by club members.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'hall-of-fame',
    featured: false,
    isPlaceholder: true,
  },
  {
    id: 'hof-slot-3',
    title: 'University & Open-Source Recognition Slot',
    category: 'recognitions',
    award: 'Recognition Pending Verification',
    year: null,
    credits: 'Contributor credits pending',
    summary:
      'Reserved spotlight for a verified institutional commendation, fellowship, or campus engineering contribution.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'hall-of-fame',
    featured: false,
    isPlaceholder: true,
  },
];

export const archiveAchievements: AchievementItem[] = [
  {
    id: 'archive-slot-1',
    title: 'Inter-College Hackathon Entry Slot',
    category: 'hackathons',
    award: 'Award / Citation Pending',
    year: null,
    credits: 'Team credits pending verification',
    summary:
      'Structured archive record for verified hackathon submissions, prototype demos, and jury citations.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'archive',
    featured: true,
    isPlaceholder: true,
  },
  {
    id: 'archive-slot-2',
    title: 'National Coding Contest Entry Slot',
    category: 'competitions',
    award: 'Rank / Certificate Pending',
    year: null,
    credits: 'Participant credits pending verification',
    summary:
      'Structured archive record for algorithmic contest standings, qualifying rounds, and finalist certificates.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'archive',
    featured: true,
    isPlaceholder: true,
  },
  {
    id: 'archive-slot-3',
    title: 'Student Technical Recognition Slot',
    category: 'recognitions',
    award: 'Honor Pending',
    year: null,
    credits: 'Student credits pending',
    summary:
      'Campus or external student technical recognition documented upon verification with club coordinators.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'archive',
    featured: false,
    isPlaceholder: true,
  },
  {
    id: 'archive-slot-4',
    title: 'Verified Certificate & Commendation Slot',
    category: 'certificates',
    award: 'Issuer Pending',
    year: null,
    credits: 'Recipient credits pending',
    summary:
      'Verified technical certification or competition merit record awaiting official archive upload.',
    imageSrc: null,
    certificateUrl: null,
    tier: 'archive',
    featured: false,
    isPlaceholder: true,
  },
];

export const achievementLegacyMilestones: TimelineMilestone[] = [
  {
    id: 'legacy-milestone-1',
    yearLabel: null,
    phaseLabel: 'CHRONOLOGICAL ENTRY // 01',
    title: 'Milestone Record Slot — Competitive Build Cycle',
    description:
      'Reserved chronological entry documenting how Coder’s Hub DSPMU student builders represented the university in verified engineering challenges.',
    accent: 'primary',
    imageSrc: null,
    isPlaceholder: true,
  },
  {
    id: 'legacy-milestone-2',
    yearLabel: null,
    phaseLabel: 'CHRONOLOGICAL ENTRY // 02',
    title: 'Milestone Record Slot — Collective Growth',
    description:
      'Reserved chronological entry highlighting verified collaborative wins, open-source milestones, and community recognition over time.',
    accent: 'cyan',
    imageSrc: null,
    isPlaceholder: true,
  },
];
