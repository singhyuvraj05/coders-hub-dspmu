import type { FilterOption } from '@/components/ui/FilterBar';
import type { TeamMember, TeamTrack } from '@/types/content';

export const teamFilterOptions: FilterOption<'all' | TeamTrack>[] = [
  { id: 'all', label: 'All Members' },
  { id: 'technical', label: 'Tech' },
  { id: 'media', label: 'Media' },
  { id: 'management', label: 'Management' },
];

export const facultyCoordinators: TeamMember[] = [
  {
    id: 'faculty-slot-1',
    name: 'Faculty Coordinator Slot 01',
    role: 'Faculty designation pending official verification',
    department: 'Department awaiting verification',
    track: 'faculty',
    portraitSrc: null,
    linkedinUrl: null,
    githubUrl: null,
    profileUrl: null,
    isPlaceholder: true,
  },
  {
    id: 'faculty-slot-2',
    name: 'Faculty Coordinator Slot 02',
    role: 'Faculty designation pending official verification',
    department: 'Department awaiting verification',
    track: 'faculty',
    portraitSrc: null,
    linkedinUrl: null,
    githubUrl: null,
    profileUrl: null,
    isPlaceholder: true,
  },
];

export const founders: TeamMember[] = [
  {
    "id": "kunal-keshri",
    "name": "Kunal Keshri",
    "role": "Founder",
    "portraitSrc": "/media/people/kunal-keshri.webp",
    "linkedinUrl": "https://www.linkedin.com/in/kunal-keshri-299837364/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "leadership",
    "department": null
  },
  {
    "id": "aashish-kumar",
    "name": "Aashish Kumar",
    "role": "Founder",
    "portraitSrc": "/media/people/aashish-kumar.webp",
    "linkedinUrl": "https://www.linkedin.com/in/aashish-kumar-391465289/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "leadership",
    "department": null
  },
  {
    "id": "suraj-singh-munda",
    "name": "Suraj Singh Munda",
    "role": "Founder",
    "portraitSrc": "/media/people/suraj-singh-munda.webp",
    "linkedinUrl": "https://www.linkedin.com/in/suraj-singh-munda-1ba901239/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "leadership",
    "department": null
  },
  {
    "id": "neal-chakravarty",
    "name": "Neal Chakravarty",
    "role": "Founder",
    "portraitSrc": "/media/people/neal-chakravarty.webp",
    "linkedinUrl": "https://www.linkedin.com/in/neal-chakravarty/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "leadership",
    "department": null
  },
  {
    "id": "ujjwal-bhadani",
    "name": "Ujjwal Bhadani",
    "role": "Founder",
    "portraitSrc": "/media/people/ujjwal-bhadani.webp",
    "linkedinUrl": "https://www.linkedin.com/in/ujjwal-bhadani/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "leadership",
    "department": null
  },
  {
    "id": "prachi-kumari",
    "name": "Prachi Kumari",
    "role": "Founder",
    "portraitSrc": "/media/people/prachi-kumari.webp",
    "linkedinUrl": "https://www.linkedin.com/in/prachi-kumari-19ab94366/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "leadership",
    "department": null
  }
];

export const teamRoster: TeamMember[] = [
  {
    "id": "yuvraj-singh",
    "name": "Yuvraj Singh",
    "role": "Event Lead",
    "portraitSrc": "/media/people/yuvraj-singh.webp",
    "linkedinUrl": "https://www.linkedin.com/in/yuvrajsinghdev",
    "githubUrl": "https://github.com/singhyuvraj05",
    "profileUrl": null,
    "bio": "Yuvraj helps run club events and takes part in hackathons and coding competitions. He enjoys building full-stack applications.",
    "isPlaceholder": false,
    "track": "technical",
    "department": null
  },
  {
    "id": "anas-alam",
    "name": "Anas Alam",
    "role": "Technical Associate",
    "portraitSrc": "/media/people/anas-alam.webp",
    "linkedinUrl": "https://www.linkedin.com/in/anasalam-xyz",
    "githubUrl": "https://github.com/anasalam-xyz",
    "profileUrl": null,
    "bio": "Anas enjoys competitive programming, systems programming and building backends for web applications.",
    "isPlaceholder": false,
    "track": "technical",
    "department": null
  },
  {
    "id": "pawan-sen",
    "name": "Pawan Sen",
    "role": "Technical Associate",
    "portraitSrc": "/media/people/pawan-sen.webp",
    "linkedinUrl": "https://www.linkedin.com/in/pawan-sen-b2192136a/",
    "githubUrl": "https://github.com/Pawan-sen56",
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "technical",
    "department": null
  },
  {
    "id": "swapnil-govind-pathak",
    "name": "Swapnil Govind Pathak",
    "role": "Media Lead",
    "portraitSrc": "/media/people/swapnil-govind-pathak.webp",
    "linkedinUrl": "https://www.linkedin.com/in/swapnil-govind",
    "githubUrl": "https://github.com/swapnilpathak1406",
    "profileUrl": null,
    "bio": "Swapnil explores cybersecurity and builds practical projects. His interests also include multiplayer games, cars and nature photography.",
    "isPlaceholder": false,
    "track": "media",
    "department": null
  },
  {
    "id": "krishna-kumar-mahto",
    "name": "Krishna Kumar Mahto",
    "role": "Media Support",
    "portraitSrc": null,
    "linkedinUrl": null,
    "githubUrl": null,
    "profileUrl": null,
    "bio": "Krishna describes himself as a jack of all trades.",
    "isPlaceholder": false,
    "track": "media",
    "department": null
  },
  {
    "id": "sahil-das-goswami",
    "name": "Sahil Das Goswami",
    "role": "Management Head",
    "portraitSrc": null,
    "linkedinUrl": "https://www.linkedin.com/in/sahil-das-goswami-905276414",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "management",
    "department": null
  },
  {
    "id": "anushka-priya",
    "name": "Anushka Priya",
    "role": "Operational Lead",
    "portraitSrc": "/media/people/anushka-priya.webp",
    "linkedinUrl": "https://www.linkedin.com/in/anushka-priya-a49027391",
    "githubUrl": "https://github.com/anushkapriya346-ux",
    "profileUrl": null,
    "bio": "Anushka is interested in artificial intelligence and machine learning and enjoys taking part in technical events.",
    "isPlaceholder": false,
    "track": "management",
    "department": null
  },
  {
    "id": "aryan-kumar",
    "name": "Aryan Kumar",
    "role": "Event Lead",
    "portraitSrc": "/media/people/aryan-kumar.webp",
    "linkedinUrl": "https://www.linkedin.com/in/aryan-kumar-1121b142a/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": "Aryan enjoys breaking complex problems into clean, working code.",
    "isPlaceholder": false,
    "track": "management",
    "department": null
  },
  {
    "id": "nitesh-trikey",
    "name": "Nitesh Trikey",
    "role": "Designer",
    "portraitSrc": null,
    "linkedinUrl": null,
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "media",
    "department": null
  },
  {
    "id": "neha-kumari",
    "name": "Neha Kumari",
    "role": "Management Team",
    "portraitSrc": null,
    "linkedinUrl": null,
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "management",
    "department": null
  },
  {
    "id": "aditya-sahu",
    "name": "Aditya Sahu",
    "role": "Technical Associate",
    "portraitSrc": "/media/people/aditya-sahu.webp",
    "linkedinUrl": "https://www.linkedin.com/in/aadiscream/",
    "githubUrl": null,
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "technical",
    "department": null
  },
  {
    "id": "shambhavi",
    "name": "Shambhavi",
    "role": "Operations Lead",
    "portraitSrc": "/media/people/shambhavi.webp",
    "linkedinUrl": "https://www.linkedin.com/in/shambhavi-58413b38a",
    "githubUrl": "https://github.com/ShambhaviKumari93",
    "profileUrl": null,
    "bio": null,
    "isPlaceholder": false,
    "track": "management",
    "department": null
  }
];

export const homeTeamPreviewSlots = teamRoster.slice(0, 4);
