import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeShieldEntranceSheen,
  HERO_ENERGY_TRACE_TIMING,
  HERO_ENTRANCE_SHIELD_SHEEN,
  MOTION_DURATIONS_MS,
} from '../src/motion/tokens.ts';

test('computeShieldEntranceSheen stays zero before window, peaks inside window, and skips late WebGL initialization', () => {
  const pre = computeShieldEntranceSheen(0.2);
  assert.equal(pre.active, false);
  assert.equal(pre.intensity, 0);

  const mid = computeShieldEntranceSheen(
    (HERO_ENTRANCE_SHIELD_SHEEN.startSec + HERO_ENTRANCE_SHIELD_SHEEN.endSec) / 2
  );
  assert.equal(mid.active, true);
  assert.ok(mid.intensity > 1.0 && mid.intensity <= HERO_ENTRANCE_SHIELD_SHEEN.maxIntensity);
  assert.ok(mid.lightX > -4.2 && mid.lightX < 4.2);

  // Late WebGL mount (e.g. slow connection at 1.9s) must NOT trigger a second entrance sheen.
  const late = computeShieldEntranceSheen(1.9);
  assert.equal(late.active, false);
  assert.equal(late.intensity, 0);

  const invalid = computeShieldEntranceSheen(Number.NaN);
  assert.equal(invalid.active, false);
  assert.equal(invalid.intensity, 0);
});

test('Phase E2 hero entrance timeline preserves quiet gap and matches CSS motion tokens', () => {
  assert.equal(
    HERO_ENERGY_TRACE_TIMING.totalDesktopMs,
    MOTION_DURATIONS_MS.architecturalDesktop
  );
  assert.equal(
    HERO_ENERGY_TRACE_TIMING.totalMobileMs,
    MOTION_DURATIONS_MS.architecturalMobile
  );
  assert.ok(
    HERO_ENERGY_TRACE_TIMING.cyanEndpointStartMs >
      HERO_ENERGY_TRACE_TIMING.leftRailDurationMs
  );
  assert.ok(
    HERO_ENTRANCE_SHIELD_SHEEN.endSec * 1000 <
      HERO_ENERGY_TRACE_TIMING.totalDesktopMs
  );
});
