import { galleryCollections } from './gallery.ts';
import type { EventCategory, EventItem, EventStatus } from '@/types/content';

export const eventCategoryOptions: { id: 'all' | EventCategory; label: string }[] = [
  { id: 'all', label: 'All Events' },
  { id: 'codejam', label: 'CodeJam' },
  { id: 'tech', label: 'Technology' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'community', label: 'Community' },
];

export const eventStatusOptions: { id: 'all' | EventStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'ongoing', label: 'Ongoing' },
  { id: 'completed', label: 'Completed' },
];

// Completed events use the same cover, dates and descriptions as their albums.
function recap(id: string, category: EventCategory): EventItem {
  const album = galleryCollections.find(item => item.id === id);
  if (!album) throw new Error('Missing event album ' + id);
  return {
    id, category, title: album.title, status: 'completed',
    dateLabel: album.dateLabel, dateISO: null, venue: null,
    summary: album.description, imageSrc: album.coverSrc,
    registrationUrl: null, isArchive: true, isPlaceholder: false,
  };
}

export const featuredEventSlot = recap('codejam', 'codejam');
export const supportingEventSlots = [
  recap('hacktoberfest', 'tech'),
  recap('devspark', 'tech'),
  recap('eklavya', 'tech'),
];
export const pastEventArchiveSlots = [
  recap('tekken', 'gaming'),
  recap('teachers', 'community'),
  recap('rivals', 'community'),
];
export const explorerEventSlots = [featuredEventSlot, ...supportingEventSlots, ...pastEventArchiveSlots];
