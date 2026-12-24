import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SHIELD_BOTTOM_RAIL_SHAPE,
  SHIELD_LETTER_SHAPES,
  SHIELD_TOP_RAIL_SHAPE,
} from '../src/components/visualizations/shield/shieldLogoPaths.ts';
import { isWebGLAvailable } from '../src/components/visualizations/shared/webglCapabilities.ts';
import { getVerifiedRecruitmentStatus } from '../src/data/join.ts';

test('getVerifiedRecruitmentStatus drives Join Us status exclusively from siteConfig', () => {
  const pending = getVerifiedRecruitmentStatus(null);
  assert.equal(pending.badgeText, 'ANNOUNCEMENT PENDING');

  const upcoming = getVerifiedRecruitmentStatus('upcoming');
  assert.equal(upcoming.badgeText, 'ANNOUNCEMENT PENDING');

  const open = getVerifiedRecruitmentStatus('open');
  assert.equal(open.badgeText, 'REGISTRATIONS OPEN');

  const closed = getVerifiedRecruitmentStatus('closed');
  assert.equal(closed.badgeText, 'REGISTRATIONS CLOSED');
});

test('shield logo vector paths contain full official rail and wordmark geometry', () => {
  assert.ok(SHIELD_TOP_RAIL_SHAPE.outer.length >= 16);
  assert.ok(SHIELD_BOTTOM_RAIL_SHAPE.outer.length >= 24);
  assert.equal(SHIELD_LETTER_SHAPES.length, 15);
  const totalHoles = SHIELD_LETTER_SHAPES.reduce(
    (sum, s) => sum + s.holes.length,
    0
  );
  assert.equal(totalHoles, 7);
});

test('isWebGLAvailable fails safely without throwing in non-DOM environments', () => {
  assert.equal(isWebGLAvailable(), false);
});
