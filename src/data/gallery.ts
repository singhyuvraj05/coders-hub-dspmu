import type { FilterOption } from '@/components/ui/FilterBar';
import type {
  GalleryCategory,
  GalleryCollection,
  GalleryItem,
} from '@/types/content';

export const galleryCategoryLabels: Record<GalleryCategory, string> = {
  hackathons: 'HACKATHONS',
  codejam: 'CODEJAM',
  competitions: 'CODING COMPETITIONS',
  workshops: 'WORKSHOPS',
  seminars: 'TECHNICAL SEMINARS',
  community: 'COMMUNITY',
};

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
    "id": "codejam-presentation",
    "caption": "A student receives a certificate in front of the CodeJam display.",
    "category": "codejam",
    "dateLabel": null,
    "imageSrc": "/media/gallery/codejam-presentation.webp",
    "aspect": "16/10",
    "collectionId": "codejam",
    "isPlaceholder": false
  },
  {
    "id": "codejam-briefing",
    "caption": "A speaker introduces the event at the lectern.",
    "category": "codejam",
    "dateLabel": null,
    "imageSrc": "/media/gallery/codejam-briefing.webp",
    "aspect": "16/10",
    "collectionId": "codejam",
    "isPlaceholder": false
  },
  {
    "id": "codejam-laptop",
    "caption": "A participant concentrates on a laptop.",
    "category": "codejam",
    "dateLabel": null,
    "imageSrc": "/media/gallery/codejam-laptop.webp",
    "aspect": "portrait",
    "collectionId": "codejam",
    "isPlaceholder": false
  },
  {
    "id": "codejam-microphone",
    "caption": "A student speaks into a microphone beside the display.",
    "category": "codejam",
    "dateLabel": null,
    "imageSrc": "/media/gallery/codejam-microphone.webp",
    "aspect": "portrait",
    "collectionId": "codejam",
    "isPlaceholder": false
  },
  {
    "id": "codejam-group",
    "caption": "The group gathers under the CodeJam banner.",
    "category": "codejam",
    "dateLabel": null,
    "imageSrc": "/media/gallery/codejam-group.webp",
    "aspect": "16/10",
    "collectionId": "codejam",
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest-team",
    "caption": "Five participants gather behind a laptop in the lecture hall.",
    "category": "community",
    "dateLabel": "24 October 2026",
    "imageSrc": "/media/gallery/hacktoberfest-team.webp",
    "aspect": "4/3",
    "collectionId": "hacktoberfest",
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest-stage",
    "caption": "A speaker raises a hand in front of the Hacktoberfest slide.",
    "category": "community",
    "dateLabel": "24 October 2026",
    "imageSrc": "/media/gallery/hacktoberfest-stage.webp",
    "aspect": "portrait",
    "collectionId": "hacktoberfest",
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest-stickers",
    "caption": "A participant arranges stickers on a green table.",
    "category": "community",
    "dateLabel": "24 October 2026",
    "imageSrc": "/media/gallery/hacktoberfest-stickers.webp",
    "aspect": "portrait",
    "collectionId": "hacktoberfest",
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest-table",
    "caption": "A student works on a pattern of stickers.",
    "category": "community",
    "dateLabel": "24 October 2026",
    "imageSrc": "/media/gallery/hacktoberfest-table.webp",
    "aspect": "portrait",
    "collectionId": "hacktoberfest",
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest-prep",
    "caption": "Two students stack boxes beside a laptop.",
    "category": "community",
    "dateLabel": "24 October 2026",
    "imageSrc": "/media/gallery/hacktoberfest-prep.webp",
    "aspect": "portrait",
    "collectionId": "hacktoberfest",
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest-break",
    "caption": "A group takes a selfie during a break.",
    "category": "community",
    "dateLabel": "24 October 2026",
    "imageSrc": "/media/gallery/hacktoberfest-break.webp",
    "aspect": "4/3",
    "collectionId": "hacktoberfest",
    "isPlaceholder": false
  },
  {
    "id": "devspark-group",
    "caption": "Six people pose together at the front of the room.",
    "category": "community",
    "dateLabel": "2025",
    "imageSrc": "/media/gallery/devspark-group.webp",
    "aspect": "4/3",
    "collectionId": "devspark",
    "isPlaceholder": false
  },
  {
    "id": "devspark-speaker",
    "caption": "A presenter speaks at the lectern beside a projected screen.",
    "category": "community",
    "dateLabel": "2025",
    "imageSrc": "/media/gallery/devspark-speaker.webp",
    "aspect": "portrait",
    "collectionId": "devspark",
    "isPlaceholder": false
  },
  {
    "id": "devspark-audience",
    "caption": "Students fill the tiered rows of the lecture hall.",
    "category": "community",
    "dateLabel": "2025",
    "imageSrc": "/media/gallery/devspark-audience.webp",
    "aspect": "4/3",
    "collectionId": "devspark",
    "isPlaceholder": false
  },
  {
    "id": "devspark-handover",
    "caption": "Two students join a presentation at the front of the room.",
    "category": "community",
    "dateLabel": "2025",
    "imageSrc": "/media/gallery/devspark-handover.webp",
    "aspect": "portrait",
    "collectionId": "devspark",
    "isPlaceholder": false
  },
  {
    "id": "eklavya-course",
    "caption": "Students gather around a small vehicle in a wooden maze.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/eklavya-course.webp",
    "aspect": "4/3",
    "collectionId": "eklavya",
    "isPlaceholder": false
  },
  {
    "id": "eklavya-hall",
    "caption": "Rows of students sit in the lecture hall.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/eklavya-hall.webp",
    "aspect": "4/3",
    "collectionId": "eklavya",
    "isPlaceholder": false
  },
  {
    "id": "eklavya-stage",
    "caption": "A group holds a plaque in front of the Eklavya backdrop.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/eklavya-stage.webp",
    "aspect": "16/10",
    "collectionId": "eklavya",
    "isPlaceholder": false
  },
  {
    "id": "eklavya-backdrop",
    "caption": "Two participants pose on the festival stage.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/eklavya-backdrop.webp",
    "aspect": "portrait",
    "collectionId": "eklavya",
    "isPlaceholder": false
  },
  {
    "id": "tekken-match",
    "caption": "Two players use controllers at the tournament desk.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/tekken-match.webp",
    "aspect": "16/10",
    "collectionId": "tekken",
    "isPlaceholder": false
  },
  {
    "id": "tekken-selection",
    "caption": "Players sit in front of the character selection screen.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/tekken-selection.webp",
    "aspect": "16/10",
    "collectionId": "tekken",
    "isPlaceholder": false
  },
  {
    "id": "tekken-audience",
    "caption": "Spectators sit facing the front of the hall beside the club banner.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/tekken-audience.webp",
    "aspect": "4/3",
    "collectionId": "tekken",
    "isPlaceholder": false
  },
  {
    "id": "tekken-controller",
    "caption": "A participant holds a controller and looks toward the screen.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/tekken-controller.webp",
    "aspect": "portrait",
    "collectionId": "tekken",
    "isPlaceholder": false
  },
  {
    "id": "tekken-certificate",
    "caption": "Two participants pose with a certificate and a trophy.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/tekken-certificate.webp",
    "aspect": "4/3",
    "collectionId": "tekken",
    "isPlaceholder": false
  },
  {
    "id": "teachers-group",
    "caption": "Students and teachers gather beside a decorated chalkboard.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/teachers-group.webp",
    "aspect": "4/3",
    "collectionId": "teachers",
    "isPlaceholder": false
  },
  {
    "id": "teachers-gift",
    "caption": "Two people exchange a wrapped gift in the classroom.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/teachers-gift.webp",
    "aspect": "4/3",
    "collectionId": "teachers",
    "isPlaceholder": false
  },
  {
    "id": "teachers-cake",
    "caption": "A group poses behind two cakes and a row of balloons.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/teachers-cake.webp",
    "aspect": "4/3",
    "collectionId": "teachers",
    "isPlaceholder": false
  },
  {
    "id": "teachers-board",
    "caption": "Pink and white balloons frame a Teachers’ Day message.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/teachers-board.webp",
    "aspect": "4/3",
    "collectionId": "teachers",
    "isPlaceholder": false
  },
  {
    "id": "rivals-group",
    "caption": "Students pose beside the College Rivals vehicle.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/rivals-group.webp",
    "aspect": "4/3",
    "collectionId": "rivals",
    "isPlaceholder": false
  },
  {
    "id": "rivals-booth",
    "caption": "Students gather around a demonstration at the booth.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/rivals-booth.webp",
    "aspect": "portrait",
    "collectionId": "rivals",
    "isPlaceholder": false
  },
  {
    "id": "rivals-pair",
    "caption": "Two attendees take a selfie at the crowded venue.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/rivals-pair.webp",
    "aspect": "16/10",
    "collectionId": "rivals",
    "isPlaceholder": false
  },
  {
    "id": "activity-43",
    "caption": "Students roll newspaper sheets at two classroom tables.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/activity-43.webp",
    "aspect": "16/10",
    "collectionId": "activity",
    "isPlaceholder": false
  },
  {
    "id": "activity-42",
    "caption": "A team works beside the Coder’s Hub DSPMU banner.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/activity-42.webp",
    "aspect": "16/10",
    "collectionId": "activity",
    "isPlaceholder": false
  },
  {
    "id": "activity-44",
    "caption": "Students discuss a stack of books on a paper structure.",
    "category": "community",
    "dateLabel": null,
    "imageSrc": "/media/gallery/activity-44.webp",
    "aspect": "4/3",
    "collectionId": "activity",
    "isPlaceholder": false
  }
];

export const galleryCollections: GalleryCollection[] = [
  {
    "id": "codejam",
    "title": "CodeJam",
    "description": "A look inside CodeJam, from the opening briefing to the certificate presentation.",
    "category": "codejam",
    "accent": "primary",
    "dateLabel": null,
    "photoCount": 5,
    "coverSrc": "/media/gallery/codejam-presentation.webp",
    "previewSrcs": [
      "/media/gallery/codejam-briefing.webp",
      "/media/gallery/codejam-laptop.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "hacktoberfest",
    "title": "Hacktoberfest 2026",
    "description": "Students take the microphone, arrange stickers and share a break in the lecture hall.",
    "category": "community",
    "accent": "cyan",
    "dateLabel": "24 October 2026",
    "photoCount": 6,
    "coverSrc": "/media/gallery/hacktoberfest-team.webp",
    "previewSrcs": [
      "/media/gallery/hacktoberfest-stage.webp",
      "/media/gallery/hacktoberfest-stickers.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "devspark",
    "title": "DevSpark 2025",
    "description": "A speaker takes the floor in a packed lecture hall at DevSpark.",
    "category": "community",
    "accent": "lime",
    "dateLabel": "2025",
    "photoCount": 4,
    "coverSrc": "/media/gallery/devspark-group.webp",
    "previewSrcs": [
      "/media/gallery/devspark-speaker.webp",
      "/media/gallery/devspark-audience.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "eklavya",
    "title": "Eklavya Techfest",
    "description": "From a wooden maze on the lawn to a presentation on stage, Eklavya took place across campus.",
    "category": "community",
    "accent": "primary",
    "dateLabel": null,
    "photoCount": 4,
    "coverSrc": "/media/gallery/eklavya-course.webp",
    "previewSrcs": [
      "/media/gallery/eklavya-hall.webp",
      "/media/gallery/eklavya-stage.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "tekken",
    "title": "Tekken 7 Gaming Tournament",
    "description": "Players face off at the front of the hall as spectators follow the action on screen.",
    "category": "community",
    "accent": "cyan",
    "dateLabel": null,
    "photoCount": 5,
    "coverSrc": "/media/gallery/tekken-match.webp",
    "previewSrcs": [
      "/media/gallery/tekken-selection.webp",
      "/media/gallery/tekken-audience.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "teachers",
    "title": "Teachers’ Day",
    "description": "The classroom fills with balloons, cakes and gifts for Teachers’ Day.",
    "category": "community",
    "accent": "lime",
    "dateLabel": null,
    "photoCount": 4,
    "coverSrc": "/media/gallery/teachers-group.webp",
    "previewSrcs": [
      "/media/gallery/teachers-gift.webp",
      "/media/gallery/teachers-cake.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "rivals",
    "title": "College Rivals",
    "description": "Students meet at the College Rivals booth and gather for a group photograph.",
    "category": "community",
    "accent": "primary",
    "dateLabel": null,
    "photoCount": 3,
    "coverSrc": "/media/gallery/rivals-group.webp",
    "previewSrcs": [
      "/media/gallery/rivals-booth.webp",
      "/media/gallery/rivals-pair.webp"
    ],
    "isPlaceholder": false
  },
  {
    "id": "activity",
    "title": "Club activities",
    "description": "Students work in small groups, rolling newspaper sheets and testing their paper structures.",
    "category": "community",
    "accent": "cyan",
    "dateLabel": null,
    "photoCount": 3,
    "coverSrc": "/media/gallery/activity-43.webp",
    "previewSrcs": [
      "/media/gallery/activity-42.webp",
      "/media/gallery/activity-44.webp"
    ],
    "isPlaceholder": false
  }
];

export const galleryFilterOptions: FilterOption<string>[] = [
  { id: 'all', label: 'All photos' },
  ...galleryCollections.map(({id, title}) => ({ id, label: title })),
];

export const homeGalleryPreviewSlots = ['eklavya-course', 'hacktoberfest-team', 'activity-43'].map(
  id => galleryExplorerItems.find(item => item.id === id)!
);
