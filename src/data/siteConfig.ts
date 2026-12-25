import type { SiteConfig } from '@/types/content';

export const clubRepositoryUrl = 'https://github.com/codershubdspmuwebmaster/codersHubMainWebsite';
const foundingYear = '2025';

export const siteConfig: SiteConfig = {
  clubName: "Coder's Hub DSPMU",
  shortName: "CODER'S HUB",
  tagline: 'THE DEVELOPER COLLECTIVE',
  institution: 'Dr. Shyama Prasad Mukherjee University, Ranchi.',
  city: 'DSPMU // RANCHI',
  coordinates: '23.38° N · 85.32° E',
  establishedLabel: `EST. ${foundingYear}`,
  copyrightYear: 2026,
  footerDescription:
    'Student-led coding collective building software, engineering culture, and technical community on campus.',
  officialEmail: 'codershubdspmu@gmail.com',
  instagramUrl: 'https://www.instagram.com/codershubdspmu/',
  linkedinUrl: 'https://www.linkedin.com/company/coders-hub-dspmu/posts/',
  registrationUrl: null,
  recruitmentStatus: null,
  stats: {
    activeMembers: 18,
    eventsHosted: 7,
    // Count the deployed club website once. Its individual pages are features.
    shippedProjects: 1,
    establishedYear: foundingYear,
    isPlaceholder: false,
  },
};
