import type { FilterOption } from '@/components/ui/FilterBar';
import type {
  GalleryCategory,
  GalleryCollection,
  GalleryItem,
} from '@/types/content';

export const galleryFilterOptions: FilterOption<'all' | GalleryCategory>[] = [
  { id: 'all', label: 'All Photos' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'codejam', label: 'CodeJam' },
  { id: 'competitions', label: 'Coding Competitions' },
  { id: 'workshops', label: 'Workshops' },
  { id: 'seminars', label: 'Technical Seminars' },
  { id: 'community', label: 'Community' },
];

export const galleryCategoryLabels: Record<GalleryCategory, string> = {
  hackathons: 'HACKATHONS',
  codejam: 'CODEJAM',
  competitions: 'CODING COMPETITIONS',
  workshops: 'WORKSHOPS',
  seminars: 'TECHNICAL SEMINARS',
  community: 'COMMUNITY',
};

export const homeGalleryPreviewSlots: GalleryItem[] = [
  {
    id: 'gallery-slot-1',
    caption: 'Campus Build Sprint — Frame awaiting official photograph',
    category: 'hackathons',
    dateLabel: 'ARCHIVE // 01',
    imageSrc: null,
    aspect: '16/10',
    isPlaceholder: true,
  },
  {
    id: 'gallery-slot-2',
    caption: 'CodeJam Session — Frame awaiting official photograph',
    category: 'codejam',
    dateLabel: 'ARCHIVE // 02',
    imageSrc: null,
    aspect: '16/10',
    isPlaceholder: true,
  },
  {
    id: 'gallery-slot-3',
    caption: 'Technical Workshop — Frame awaiting official photograph',
    category: 'workshops',
    dateLabel: 'ARCHIVE // 03',
    imageSrc: null,
    aspect: '16/10',
    isPlaceholder: true,
  },
];

export const galleryHeroFrames = [
  {
    id: 'hero-frame-1',
    label: 'FRAME // 01',
    positionClass: 'top-10 left-8 xl:left-16 w-52 xl:w-60 aspect-[16/10]',
    cornerClass: 'top-2 left-2 border-t border-l border-primary',
  },
  {
    id: 'hero-frame-2',
    label: 'FRAME // 02',
    positionClass: 'top-14 right-8 xl:right-16 w-48 xl:w-52 aspect-[4/3]',
    cornerClass: 'top-2 right-2 border-t border-r border-cyan-rim',
  },
  {
    id: 'hero-frame-3',
    label: 'FRAME // 03',
    positionClass: 'bottom-12 left-12 xl:left-24 w-48 xl:w-52 aspect-[4/3]',
    cornerClass: 'bottom-2 left-2 border-b border-l border-lime-highlight',
  },
  {
    id: 'hero-frame-4',
    label: 'FRAME // 04',
    positionClass: 'bottom-10 right-10 xl:right-20 w-56 xl:w-64 aspect-[16/10]',
    cornerClass: 'bottom-2 right-2 border-b border-r border-primary',
  },
] as const;

export const galleryExplorerItems: GalleryItem[] = [
  {
    id: 'photo-slot-1',
    caption: 'Hackathon Build Sprint — Frame awaiting official photograph',
    category: 'hackathons',
    dateLabel: null,
    imageSrc: null,
    aspect: '16/10',
    collectionId: 'col-hackathons',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-2',
    caption: 'Campus Developer Gathering — Frame awaiting official photograph',
    category: 'community',
    dateLabel: null,
    imageSrc: null,
    aspect: 'portrait',
    collectionId: 'col-workshops',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-3',
    caption: 'CodeJam Algorithmic Round — Frame awaiting official photograph',
    category: 'codejam',
    dateLabel: null,
    imageSrc: null,
    aspect: '4/3',
    collectionId: 'col-codejam',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-4',
    caption: 'Hands-On Systems Workshop — Frame awaiting official photograph',
    category: 'workshops',
    dateLabel: null,
    imageSrc: null,
    aspect: '4/3',
    collectionId: 'col-workshops',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-5',
    caption: 'Technical Seminar Keynote — Frame awaiting official photograph',
    category: 'seminars',
    dateLabel: null,
    imageSrc: null,
    aspect: '4/3',
    collectionId: 'col-workshops',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-6',
    caption: 'Annual Coding Competition Finals — Wide frame awaiting photograph',
    category: 'competitions',
    dateLabel: null,
    imageSrc: null,
    aspect: '21/9',
    collectionId: 'col-codejam',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-7',
    caption: 'Demo Day Prototype Walkthrough — Frame awaiting official photograph',
    category: 'hackathons',
    dateLabel: null,
    imageSrc: null,
    aspect: '16/10',
    collectionId: 'col-hackathons',
    isPlaceholder: true,
  },
  {
    id: 'photo-slot-8',
    caption: 'Peer Mentorship & Squad Review — Frame awaiting official photograph',
    category: 'community',
    dateLabel: null,
    imageSrc: null,
    aspect: '16/10',
    collectionId: 'col-workshops',
    isPlaceholder: true,
  },
];

export const galleryCollections: GalleryCollection[] = [
  {
    id: 'col-hackathons',
    title: 'Hackathons & Build Sprints',
    description:
      'Album slot prepared for verified late-night coding sprints, team prototyping, and campus demo day moments.',
    category: 'hackathons',
    accent: 'primary',
    dateLabel: null,
    photoCount: null,
    coverSrc: null,
    previewSrcs: [],
    isPlaceholder: true,
  },
  {
    id: 'col-codejam',
    title: 'CodeJam & Competitions',
    description:
      'Album slot prepared for verified algorithmic contest rounds, problem-solving sessions, and finals photography.',
    category: 'codejam',
    accent: 'cyan',
    dateLabel: null,
    photoCount: null,
    coverSrc: null,
    previewSrcs: [],
    isPlaceholder: true,
  },
  {
    id: 'col-workshops',
    title: 'Workshops & Community',
    description:
      'Album slot prepared for verified hands-on technical seminars, peer mentorship circles, and DSPMU campus meetups.',
    category: 'workshops',
    accent: 'lime',
    dateLabel: null,
    photoCount: null,
    coverSrc: null,
    previewSrcs: [],
    isPlaceholder: true,
  },
];
