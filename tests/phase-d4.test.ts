import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampUnit,
  computeTrophyEntranceState,
  dampFactor,
  getSquareFrustumSize,
  MAX_TROPHY_PARTICLE_OFFSET_X,
  MAX_TROPHY_PARTICLE_OFFSET_Y,
  TROPHY_ENTRANCE_DURATION_SEC,
} from '../src/components/visualizations/trophy/trophyMotion.ts';

test('trophy pointer clamping & depth parallax envelopes stay safely bounded', () => {
  assert.equal(clampUnit(3.5), 1);
  assert.equal(clampUnit(-2.75), -1);
  assert.equal(clampUnit(Number.NaN), 0);
  assert.equal(clampUnit(Number.POSITIVE_INFINITY), 0);
  assert.ok(MAX_TROPHY_PARTICLE_OFFSET_X > 0 && MAX_TROPHY_PARTICLE_OFFSET_X <= 0.2);
  assert.ok(MAX_TROPHY_PARTICLE_OFFSET_Y > 0 && MAX_TROPHY_PARTICLE_OFFSET_Y <= 0.12);
});

test('trophy exhibition entrance choreography progresses through all stages and settles by 2.25s', () => {
  const t0 = computeTrophyEntranceState(0);
  assert.equal(t0.floorGlowBoot, 0);
  assert.equal(t0.pedestalSweep, 0);
  assert.equal(t0.emeraldTravel, 0);
  assert.equal(t0.orbitalSweepA, 0);
  assert.equal(t0.orbitalSweepB, 0);
  assert.equal(t0.crownGlint, 0);
  assert.equal(t0.isSettled, false);

  // Stage 1: floor reflection boots first (0.00 - 0.40s)
  const tEarly = computeTrophyEntranceState(0.25);
  assert.ok(tEarly.floorGlowBoot > 0.5);
  assert.ok(tEarly.pedestalSweep > 0 && tEarly.pedestalSweep < 0.2);
  assert.equal(tEarly.emeraldTravel, 0);

  // Stage 3 & 4: emerald rise & silver facet reveal
  const tMid = computeTrophyEntranceState(0.92);
  assert.equal(tMid.floorGlowBoot, 1);
  assert.equal(tMid.pedestalSweep, 1);
  assert.ok(tMid.emeraldTravel > 0.7);
  assert.ok(tMid.silverReveal > 0.5);
  assert.ok(tMid.orbitalSweepA > 0);
  assert.equal(tMid.orbitalSweepB, 0); // Offset timing: Band B begins at 0.98s

  // Stage 5 & 6: both opposing orbital ribbons active with offset lead + crown glint active
  const tUpper = computeTrophyEntranceState(1.42);
  assert.ok(tUpper.orbitalSweepA > tUpper.orbitalSweepB);
  assert.ok(tUpper.crownGlint > 0.5);
  assert.equal(tUpper.settleProgress, 0);
  assert.equal(tUpper.isSettled, false);

  // Stage 7: complete exhibition settle after 2.25s
  const tEnd = computeTrophyEntranceState(TROPHY_ENTRANCE_DURATION_SEC + 0.1);
  assert.equal(tEnd.floorGlowBoot, 1);
  assert.equal(tEnd.pedestalSweep, 1);
  assert.equal(tEnd.emeraldTravel, 1);
  assert.equal(tEnd.orbitalSweepA, 1);
  assert.equal(tEnd.orbitalSweepB, 1);
  assert.equal(tEnd.settleProgress, 1);
  assert.equal(tEnd.isSettled, true);
});

test('trophy square frustum sizing and frame-rate damping behave consistently across layers', () => {
  const backSize = getSquareFrustumSize(-0.82);
  const sculptureSize = getSquareFrustumSize(0);
  const frontSize = getSquareFrustumSize(0.65);

  assert.ok(backSize > sculptureSize && sculptureSize > frontSize);
  assert.ok(dampFactor(4.8, 0.016) > 0 && dampFactor(4.8, 0.016) < 1);
  assert.equal(dampFactor(4.8, 0), 0);
});
