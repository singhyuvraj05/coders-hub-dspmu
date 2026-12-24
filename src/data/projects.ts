import type { ProjectCategory, ProjectItem } from '@/types/content';

export const projectCategoryOptions: {
  id: 'all' | ProjectCategory;
  label: string;
}[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web Development' },
  { id: 'ai', label: 'AI & Machine Learning' },
  { id: 'mobile', label: 'Mobile Applications' },
  { id: 'devtools', label: 'Developer Tools' },
  { id: 'opensource', label: 'Open Source' },
  { id: 'other', label: 'Other' },
];

export const flagshipProjectSlot: ProjectItem = {
  id: 'flagship-project-slot',
  title: 'Flagship Project Case Study Slot',
  category: 'web',
  cohort: 'Cohort pending',
  summary:
    'Reserved for a flagship student-engineered software build, detailing problem statement, system architecture, and campus impact once verified club repositories are linked.',
  problemStatement:
    'Awaiting verified problem statement documenting the campus or engineering bottleneck addressed.',
  engineeringSolution:
    'Awaiting verified architecture summary detailing runtime design and technical execution.',
  architectureNote: '16:10 Interactive System Preview Frame',
  keyCapabilities: [
    'Capability specification pending verification',
    'System benchmark & deployment details pending',
  ],
  techStack: ['Stack slot 01', 'Stack slot 02', 'Stack slot 03'],
  contributors: ['Contributor records pending'],
  githubUrl: null,
  liveDemoUrl: null,
  imageSrc: null,
  featured: true,
  isPlaceholder: true,
};

export const supportingProjectSlots: ProjectItem[] = [
  {
    id: 'project-slot-alpha',
    title: 'Campus Systems Utility Slot',
    category: 'devtools',
    cohort: null,
    summary:
      'Student-built developer tool, CLI utility, or campus workflow automation build.',
    problemStatement: null,
    engineeringSolution: null,
    techStack: ['Systems', 'CLI Tooling'],
    contributors: ['Contributors pending'],
    githubUrl: null,
    liveDemoUrl: null,
    imageSrc: null,
    featured: false,
    isPlaceholder: true,
  },
  {
    id: 'project-slot-beta',
    title: 'Open-Source Sprint Build Slot',
    category: 'opensource',
    cohort: null,
    summary:
      'Collaborative library, web application, or applied AI experiment built during club sprints.',
    problemStatement: null,
    engineeringSolution: null,
    techStack: ['Web & AI', 'Open Source'],
    contributors: ['Contributors pending'],
    githubUrl: null,
    liveDemoUrl: null,
    imageSrc: null,
    featured: false,
    isPlaceholder: true,
  },
];

export const aiProjectSlot: ProjectItem = {
  id: 'project-slot-gamma',
  title: 'Applied AI & Research Slot',
  category: 'ai',
  cohort: null,
  summary:
    'Reserved for student-built machine learning pipelines, evaluation tools, or campus research prototypes.',
  problemStatement: null,
  engineeringSolution: null,
  techStack: ['ML Pipelines', 'Research'],
  contributors: ['Contributors pending'],
  githubUrl: null,
  liveDemoUrl: null,
  imageSrc: null,
  featured: false,
  isPlaceholder: true,
};

export const explorerProjectSlots: ProjectItem[] = [
  flagshipProjectSlot,
  aiProjectSlot,
  ...supportingProjectSlots,
];
