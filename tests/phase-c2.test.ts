import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterAchievements,
  filterGalleryItems,
  filterTeamMembers,
  stepLightboxIndex,
  toggleAccordionId,
} from '../src/utils/filters.ts';
import type {
  AchievementItem,
  GalleryItem,
  TeamMember,
} from '../src/types/content.ts';

test('filterTeamMembers filters all, specific tracks, and empty tracks cleanly', () => {
  const members: TeamMember[] = [
    {
      id: 'm1',
      name: 'Slot 1',
      role: 'Role',
      department: null,
      track: 'core',
      portraitSrc: null,
      linkedinUrl: null,
      githubUrl: null,
      isPlaceholder: true,
    },
    {
      id: 'm2',
      name: 'Slot 2',
      role: 'Role',
      department: null,
      track: 'technical',
      portraitSrc: null,
      linkedinUrl: null,
      githubUrl: null,
      isPlaceholder: true,
    },
  ];

  assert.equal(filterTeamMembers(members, 'all').length, 2);
  assert.equal(filterTeamMembers(members, 'core').length, 1);
  assert.equal(filterTeamMembers(members, 'events').length, 0);
});

test('filterAchievements filters archive categories and resolves selected item integrity', () => {
  const items: AchievementItem[] = [
    {
      id: 'a1',
      title: 'Hackathon Slot',
      category: 'hackathons',
      award: 'Pending',
      year: null,
      credits: 'Pending',
      summary: 'Pending summary',
      imageSrc: null,
      isPlaceholder: true,
    },
    {
      id: 'a2',
      title: 'Certificate Slot',
      category: 'certificates',
      award: 'Pending',
      year: null,
      credits: 'Pending',
      summary: 'Pending summary',
      imageSrc: null,
      isPlaceholder: true,
    },
  ];

  const filtered = filterAchievements(items, 'certificates');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0]?.id, 'a2');
  assert.equal(filterAchievements(items, 'competitions').length, 0);
});

test('filterGalleryItems & stepLightboxIndex handle filtered sets, single-image, and empty collections', () => {
  const photos: GalleryItem[] = [
    {
      id: 'g1',
      caption: 'Hackathon 1',
      category: 'hackathons',
      dateLabel: null,
      imageSrc: null,
      aspect: '16/10',
      isPlaceholder: true,
    },
    {
      id: 'g2',
      caption: 'Hackathon 2',
      category: 'hackathons',
      dateLabel: null,
      imageSrc: null,
      aspect: '16/10',
      isPlaceholder: true,
    },
    {
      id: 'g3',
      caption: 'CodeJam 1',
      category: 'codejam',
      dateLabel: null,
      imageSrc: null,
      aspect: '4/3',
      isPlaceholder: true,
    },
  ];

  const filteredHackathons = filterGalleryItems(photos, 'hackathons');
  assert.equal(filteredHackathons.length, 2);
  assert.equal(stepLightboxIndex(0, 1, filteredHackathons.length), 1);
  assert.equal(stepLightboxIndex(1, 1, filteredHackathons.length), 0);
  assert.equal(stepLightboxIndex(0, -1, filteredHackathons.length), 1);

  const singleCodejam = filterGalleryItems(photos, 'codejam');
  assert.equal(singleCodejam.length, 1);
  assert.equal(stepLightboxIndex(0, 1, singleCodejam.length), 0);
  assert.equal(stepLightboxIndex(0, -1, singleCodejam.length), 0);

  const emptyWorkshops = filterGalleryItems(photos, 'workshops');
  assert.equal(emptyWorkshops.length, 0);
  assert.equal(stepLightboxIndex(0, 1, emptyWorkshops.length), null);
});

test('toggleAccordionId supports single-open expand and collapse', () => {
  assert.equal(toggleAccordionId('faq-1', 'faq-2'), 'faq-2');
  assert.equal(toggleAccordionId('faq-2', 'faq-2'), null);
  assert.equal(toggleAccordionId(null, 'faq-1'), 'faq-1');
});
