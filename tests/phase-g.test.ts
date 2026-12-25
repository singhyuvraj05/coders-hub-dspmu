import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { galleryCollections, galleryExplorerItems, homeGalleryPreviewSlots } from '../src/data/gallery.ts';
import { founders, teamRoster, teamFilterOptions, homeTeamPreviewSlots } from '../src/data/team.ts';
import { explorerEventSlots } from '../src/data/events.ts';
import { siteConfig } from '../src/data/siteConfig.ts';
import { filterTeamMembers } from '../src/utils/filters.ts';

function checkImage(path: string | null | undefined) {
  assert.ok(path && /^\/media\/(people|gallery)\/[a-z0-9-]+\.webp$/.test(path));
  const bytes = readFileSync(new URL('../public' + path, import.meta.url));
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
}

test('Club directory has unique profiles, optional portraits and complete filters', () => {
  const people = [...founders, ...teamRoster];
  assert.equal(new Set(people.map(m => m.id)).size, people.length);
  assert.ok(founders.some(m => m.name === 'Neal Chakravarty'));
  assert.deepEqual(filterTeamMembers(teamRoster, 'all'), teamRoster);
  const tabs = teamFilterOptions.filter(t => t.id !== 'all');
  assert.equal(tabs.flatMap(t => filterTeamMembers(teamRoster, t.id)).length, teamRoster.length);
  for (const m of people) {
    assert.ok(m.name.trim() && m.role.trim() && !m.isPlaceholder);
    if (m.portraitSrc !== null) checkImage(m.portraitSrc);
    for (const url of [m.linkedinUrl,m.githubUrl,m.profileUrl]) {
      if (url) assert.equal(new URL(url).protocol, 'https:');
    }
  }
  assert.equal(homeTeamPreviewSlots.length, 4);
});

test('Gallery images, covers, counts and completed event albums agree', () => {
  for (const item of galleryExplorerItems) {
    checkImage(item.imageSrc);
    assert.ok(galleryCollections.some(c => c.id === item.collectionId));
  }
  for (const c of galleryCollections) {
    const items = galleryExplorerItems.filter(item => item.collectionId === c.id);
    assert.equal(items.length, c.photoCount);
    for (const src of [c.coverSrc, ...c.previewSrcs]) assert.ok(items.some(item => item.imageSrc === src));
  }
  for (const e of explorerEventSlots.filter(e => e.isArchive)) {
    assert.equal(e.status, 'completed');
    assert.ok(galleryCollections.some(album => album.id === e.id && album.coverSrc === e.imageSrc));
  }
  assert.equal(homeGalleryPreviewSlots.filter(Boolean).length, 3);
});

test('Shared contact settings use official club destinations', () => {
  assert.equal(siteConfig.officialEmail, 'codershubdspmu@gmail.com');
  assert.equal(siteConfig.instagramUrl, 'https://www.instagram.com/codershubdspmu/');
  assert.equal(siteConfig.linkedinUrl, 'https://www.linkedin.com/company/coders-hub-dspmu/posts/');
});
