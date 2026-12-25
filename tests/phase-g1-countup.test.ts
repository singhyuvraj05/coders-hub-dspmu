import assert from 'node:assert/strict';
import { test } from 'node:test';
import { siteConfig } from '../src/data/siteConfig.ts';
import { COUNT_DURATION_MS, statAtTime, statRange } from '../src/motion/statCounter.ts';

test('Home counters advance in whole steps and stop at the configured values', () => {
  const { activeMembers, eventsHosted, shippedProjects, establishedYear } = siteConfig.stats;
  for (const value of [activeMembers, eventsHosted, shippedProjects, establishedYear]) {
    const range = statRange(String(value), value === establishedYear);
    assert.ok(range);
    const { start, end } = range;
    assert.equal(start, value === establishedYear ? 2000 : 0);
    assert.equal(statAtTime(start, end, -1), start);
    let previous = start;
    for (let ms = 0; ms < COUNT_DURATION_MS; ms += 16) {
      const current = statAtTime(start, end, ms);
      assert.ok(Number.isInteger(current) && current >= previous && current <= end);
      previous = current;
    }
    assert.equal(String(statAtTime(start, end, COUNT_DURATION_MS)), String(value));
    assert.equal(statAtTime(start, end, 60000), end);
  }
});

test('Counters share the same pace regardless of frame rate', () => {
  assert.equal(statAtTime(0, 18, COUNT_DURATION_MS / 2), 9);
  assert.equal(statAtTime(0, 1, COUNT_DURATION_MS / 2), 1);
  assert.equal(statAtTime(2000, 2025, COUNT_DURATION_MS * 0.8), 2020);
});

test('Missing or formatted stats remain static', () => {
  for (const label of ['', '—', '0', '7+', '02', '-1', '1.2', '9007199254740992']) {
    assert.equal(statRange(label, false), null);
  }
});
