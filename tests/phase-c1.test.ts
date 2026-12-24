import assert from 'node:assert/strict';
import test from 'node:test';
import { getCountdownState } from '../src/utils/countdown.ts';
import { filterEvents, filterProjects } from '../src/utils/filters.ts';
import type { EventItem, ProjectItem } from '../src/types/content.ts';

test('getCountdownState handles missing (null/empty) and invalid timestamps', () => {
  assert.deepEqual(getCountdownState(null, 1_700_000_000_000), {
    status: 'pending',
    days: null,
    hours: null,
    minutes: null,
    seconds: null,
  });

  assert.deepEqual(getCountdownState('   ', 1_700_000_000_000), {
    status: 'pending',
    days: null,
    hours: null,
    minutes: null,
    seconds: null,
  });

  assert.deepEqual(getCountdownState('not-a-valid-date', 1_700_000_000_000), {
    status: 'invalid',
    days: null,
    hours: null,
    minutes: null,
    seconds: null,
  });
});

test('getCountdownState computes exact timezone-aware remaining duration and expired state', () => {
  // 2026-12-20T10:00:00+05:30 == 2026-12-20T04:30:00Z
  const targetISO = '2026-12-20T10:00:00+05:30';
  const targetUtcMs = Date.parse('2026-12-20T04:30:00Z');
  // 2 days, 3 hours, 4 minutes, 5 seconds before target
  const deltaMs = (((2 * 24 + 3) * 60 + 4) * 60 + 5) * 1000;
  const nowMs = targetUtcMs - deltaMs;

  assert.deepEqual(getCountdownState(targetISO, nowMs), {
    status: 'active',
    days: '02',
    hours: '03',
    minutes: '04',
    seconds: '05',
  });

  // Expired timestamp
  assert.deepEqual(getCountdownState(targetISO, targetUtcMs + 1000), {
    status: 'expired',
    days: '00',
    hours: '00',
    minutes: '00',
    seconds: '00',
  });
});

test('filterEvents handles category, status, combined filters, and zero-match fixtures', () => {
  const fixtureEvents: EventItem[] = [
    {
      id: 'fx-1',
      title: 'Fixture Hackathon',
      category: 'hackathons',
      status: 'upcoming',
      dateISO: '2027-01-15T09:00:00+05:30',
      dateLabel: 'Jan 2027',
      venue: 'Campus Hall',
      summary: 'Test fixture',
      imageSrc: null,
      registrationUrl: null,
      isPlaceholder: true,
    },
    {
      id: 'fx-2',
      title: 'Fixture Workshop',
      category: 'workshops',
      status: 'completed',
      dateISO: '2025-02-10T10:00:00+05:30',
      dateLabel: 'Feb 2025',
      venue: 'Lab 2',
      summary: 'Test fixture',
      imageSrc: null,
      registrationUrl: null,
      isPlaceholder: true,
    },
  ];

  assert.equal(filterEvents(fixtureEvents, 'all', 'all').length, 2);
  assert.equal(filterEvents(fixtureEvents, 'hackathons', 'upcoming').length, 1);
  assert.equal(filterEvents(fixtureEvents, 'hackathons', 'completed').length, 0);
  assert.equal(filterEvents(fixtureEvents, 'codejam', 'all').length, 0);
});

test('filterProjects handles category filtering and empty domain matches', () => {
  const fixtureProjects: ProjectItem[] = [
    {
      id: 'p-1',
      title: 'Web Fixture',
      category: 'web',
      cohort: null,
      summary: 'Test',
      problemStatement: null,
      engineeringSolution: null,
      techStack: [],
      contributors: [],
      githubUrl: null,
      liveDemoUrl: null,
      imageSrc: null,
      featured: false,
      isPlaceholder: true,
    },
    {
      id: 'p-2',
      title: 'DevTool Fixture',
      category: 'devtools',
      cohort: null,
      summary: 'Test',
      problemStatement: null,
      engineeringSolution: null,
      techStack: [],
      contributors: [],
      githubUrl: null,
      liveDemoUrl: null,
      imageSrc: null,
      featured: false,
      isPlaceholder: true,
    },
  ];

  assert.equal(filterProjects(fixtureProjects, 'all').length, 2);
  assert.equal(filterProjects(fixtureProjects, 'web').length, 1);
  assert.equal(filterProjects(fixtureProjects, 'mobile').length, 0);
});
