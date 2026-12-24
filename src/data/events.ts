import type { EventCategory, EventItem, EventStatus } from '@/types/content';

export const eventCategoryOptions: { id: 'all' | EventCategory; label: string }[] = [
  { id: 'all', label: 'All Events' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'codejam', label: 'CodeJam' },
  { id: 'competitions', label: 'Coding Competitions' },
  { id: 'workshops', label: 'Workshops' },
  { id: 'seminars', label: 'Technical Seminars' },
];

export const eventStatusOptions: { id: 'all' | EventStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'completed', label: 'Completed' },
];

export const featuredEventSlot: EventItem = {
  id: 'featured-slot',
  title: 'Featured Event Slot',
  category: 'hackathons',
  status: null,
  dateISO: null,
  dateLabel: 'Schedule pending publication',
  venue: 'DSPMU Campus',
  summary:
    'Flagship hackathon, build sprint, or university engineering summit hosted by Coder’s Hub DSPMU. Official schedule and registration details will appear once published.',
  imageSrc: null,
  registrationUrl: null,
  isPlaceholder: true,
};

export const supportingEventSlots: EventItem[] = [
  {
    id: 'event-slot-alpha',
    title: 'Campus Coding Contest Slot',
    category: 'competitions',
    status: null,
    dateISO: null,
    dateLabel: 'Date pending',
    venue: null,
    summary: 'Algorithmic coding contest or campus problem-solving round.',
    imageSrc: null,
    registrationUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'event-slot-beta',
    title: 'Engineering Workshop Slot',
    category: 'workshops',
    status: null,
    dateISO: null,
    dateLabel: 'Date pending',
    venue: null,
    summary: 'Hands-on technical workshop or peer-led open-source sprint.',
    imageSrc: null,
    registrationUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'event-slot-gamma',
    title: 'Technical Seminar Archive Slot',
    category: 'seminars',
    status: null,
    dateISO: null,
    dateLabel: 'Archive pending',
    venue: null,
    summary: 'Campus developer meetup, technical talk, or showcase session.',
    imageSrc: null,
    registrationUrl: null,
    isPlaceholder: true,
  },
];

export const explorerEventSlots: EventItem[] = [
  featuredEventSlot,
  ...supportingEventSlots,
];

export const pastEventArchiveSlots: EventItem[] = [
  {
    id: 'archive-slot-alpha',
    title: 'Past Event Archive Slot — Alpha',
    category: 'hackathons',
    status: null,
    dateISO: null,
    dateLabel: 'Semester / Year pending',
    venue: null,
    summary:
      'Reserved for verified summaries of what student teams built, learned, and shipped during past flagship events.',
    outcomeSummary: 'Official event record and photography pending.',
    imageSrc: null,
    registrationUrl: null,
    isArchive: true,
    isPlaceholder: true,
  },
  {
    id: 'archive-slot-beta',
    title: 'Past Event Archive Slot — Beta',
    category: 'workshops',
    status: null,
    dateISO: null,
    dateLabel: 'Semester / Year pending',
    venue: null,
    summary:
      'Reserved for verified takeaways, problem statements tackled, and community participation highlights.',
    outcomeSummary: 'Official event record and photography pending.',
    imageSrc: null,
    registrationUrl: null,
    isArchive: true,
    isPlaceholder: true,
  },
];
