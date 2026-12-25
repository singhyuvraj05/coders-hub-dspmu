import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clubRepositoryUrl, siteConfig } from '../src/data/siteConfig.ts';
import { flagshipProject, websiteViews, viewOptions } from '../src/data/projects.ts';
import { clubJourneyMilestones } from '../src/data/about.ts';
import { founders } from '../src/data/team.ts';

function checkPhoto(path: string | null) {
  assert.ok(path && path.startsWith('/media/'));
  const file = readFileSync(new URL('../public' + path, import.meta.url));
  assert.equal(file.toString('ascii', 8, 12), 'WEBP');
}

test('Home stats count the website once and use the official club repository', () => {
  assert.deepEqual(siteConfig.stats, {
    activeMembers: 18, eventsHosted: 7, shippedProjects: 1, establishedYear: '2025', isPlaceholder: false,
  });
  assert.equal(siteConfig.establishedLabel, 'EST. 2025');
  assert.equal(clubRepositoryUrl, 'https://github.com/codershubdspmuwebmaster/codersHubMainWebsite');
  assert.equal(flagshipProject.githubUrl, clubRepositoryUrl);
});

test('Website case study and feature tour use four distinct local screenshots', () => {
  assert.equal(flagshipProject.isPlaceholder, false);
  assert.equal(flagshipProject.liveDemoUrl, '/');
  const paths = [flagshipProject.imageSrc, ...websiteViews.map(v => v.imageSrc)];
  assert.equal(new Set(paths).size, 4);
  paths.forEach(checkPhoto);
  assert.deepEqual(websiteViews.map(v => v.id), ['team', 'gallery', 'events']);
  assert.deepEqual(viewOptions.slice(1).map(o => o.id), websiteViews.map(v => v.id));
});

test('About timeline has founder portraits and two illustrated events', () => {
  const [origin, ...events] = clubJourneyMilestones;
  assert.equal(origin.yearLabel, siteConfig.stats.establishedYear);
  assert.deepEqual(origin.portraits?.map(p => p.name), founders.map(f => f.name));
  origin.portraits?.forEach(p => checkPhoto(p.src));
  assert.deepEqual(events.map(e => e.title), ['DevSpark 2025', 'Hacktoberfest 2026']);
  for (const event of events) {
    assert.ok(event.yearLabel && event.imageAlt && !event.isPlaceholder);
    checkPhoto(event.imageSrc);
  }
});
