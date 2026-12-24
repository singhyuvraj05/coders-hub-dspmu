import type {
  AchievementCategory,
  AchievementItem,
  EventCategory,
  EventItem,
  EventStatus,
  GalleryCategory,
  GalleryItem,
  ProjectCategory,
  ProjectItem,
  TeamMember,
  TeamTrack,
} from '../types/content.ts';

export function filterEvents(
  events: EventItem[],
  category: 'all' | EventCategory,
  status: 'all' | EventStatus
): EventItem[] {
  return events.filter((event) => {
    const matchCategory = category === 'all' || event.category === category;
    const matchStatus = status === 'all' || event.status === status;
    return matchCategory && matchStatus;
  });
}

export function filterProjects(
  projects: ProjectItem[],
  category: 'all' | ProjectCategory
): ProjectItem[] {
  if (category === 'all') return projects;
  return projects.filter((project) => project.category === category);
}

export function filterTeamMembers(
  members: TeamMember[],
  track: 'all' | TeamTrack
): TeamMember[] {
  if (track === 'all') return members;
  return members.filter((member) => member.track === track);
}

export function filterAchievements(
  achievements: AchievementItem[],
  category: 'all' | AchievementCategory
): AchievementItem[] {
  if (category === 'all') return achievements;
  return achievements.filter((item) => item.category === category);
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: 'all' | GalleryCategory
): GalleryItem[] {
  if (category === 'all') return items;
  return items.filter((item) => item.category === category);
}

export function stepLightboxIndex(
  currentIndex: number,
  delta: number,
  total: number
): number | null {
  if (total <= 0) return null;
  if (total === 1) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function toggleAccordionId(
  currentOpenId: string | null,
  clickedId: string
): string | null {
  return currentOpenId === clickedId ? null : clickedId;
}
