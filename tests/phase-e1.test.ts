import assert from 'node:assert/strict';
import test from 'node:test';
import {
  HERO_ENERGY_TRACE_TIMING,
  MOTION_DURATIONS_MS,
  MOTION_STORAGE_KEY,
  normalizeStoredPreference,
  readStoredMotionPreference,
  resolveMotionState,
  shouldPlayHeroEnergyTrace,
  writeStoredMotionPreference,
  type StorageLike,
} from '../src/motion/tokens.ts';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

test('motion preference storage handles valid, corrupted, unavailable, and throwing storage safely', () => {
  assert.equal(normalizeStoredPreference('paused'), 'paused');
  assert.equal(normalizeStoredPreference('auto'), 'auto');
  assert.equal(normalizeStoredPreference('invalid'), 'auto');
  assert.equal(normalizeStoredPreference(null), 'auto');

  const memory = createMemoryStorage();
  assert.equal(readStoredMotionPreference(memory), 'auto');
  assert.equal(writeStoredMotionPreference('paused', memory), true);
  assert.equal(memory.getItem(MOTION_STORAGE_KEY), 'paused');
  assert.equal(readStoredMotionPreference(memory), 'paused');

  const corrupted = createMemoryStorage({ [MOTION_STORAGE_KEY]: 'unexpected' });
  assert.equal(readStoredMotionPreference(corrupted), 'auto');

  assert.equal(readStoredMotionPreference(null), 'auto');
  assert.equal(writeStoredMotionPreference('paused', null), false);

  const throwingStorage: StorageLike = {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(readStoredMotionPreference(throwingStorage), 'auto');
  assert.equal(writeStoredMotionPreference('paused', throwingStorage), false);
});

test('resolveMotionState prioritizes OS reduced motion, preserves WebGL mount on manual pause, and suspends hidden tabs', () => {
  const active = resolveMotionState({
    isReducedByOs: false,
    storedPreference: 'auto',
    isTabHidden: false,
  });
  assert.equal(active.mode, 'active');
  assert.equal(active.canAnimate, true);
  assert.equal(active.prefersStaticFallback, false);

  const paused = resolveMotionState({
    isReducedByOs: false,
    storedPreference: 'paused',
    isTabHidden: false,
  });
  assert.equal(paused.mode, 'paused');
  assert.equal(paused.canAnimate, false);
  // Manual pause keeps WebGL canvas mounted (frameloop="demand") rather than swapping to static fallback.
  assert.equal(paused.prefersStaticFallback, false);

  const osReduced = resolveMotionState({
    isReducedByOs: true,
    storedPreference: 'auto',
    isTabHidden: false,
  });
  assert.equal(osReduced.mode, 'reduced');
  assert.equal(osReduced.canAnimate, false);
  assert.equal(osReduced.prefersStaticFallback, true);

  const hiddenTab = resolveMotionState({
    isReducedByOs: false,
    storedPreference: 'auto',
    isTabHidden: true,
  });
  assert.equal(hiddenTab.mode, 'active');
  assert.equal(hiddenTab.canAnimate, false);
  assert.equal(hiddenTab.prefersStaticFallback, false);
});

test('hero architectural energy trace preserves anticipation gap and plays only on fresh root load without hash', () => {
  assert.ok(
    HERO_ENERGY_TRACE_TIMING.cyanEndpointStartMs >
      HERO_ENERGY_TRACE_TIMING.leftRailDurationMs
  );
  assert.equal(
    HERO_ENERGY_TRACE_TIMING.totalDesktopMs,
    MOTION_DURATIONS_MS.architecturalDesktop
  );
  assert.equal(
    HERO_ENERGY_TRACE_TIMING.totalMobileMs,
    MOTION_DURATIONS_MS.architecturalMobile
  );

  assert.equal(
    shouldPlayHeroEnergyTrace({
      pathname: '/',
      hash: '',
      alreadyConsumed: false,
      canAnimate: true,
    }),
    true
  );

  assert.equal(
    shouldPlayHeroEnergyTrace({
      pathname: '/',
      hash: '#club-introduction',
      alreadyConsumed: false,
      canAnimate: true,
    }),
    false
  );

  assert.equal(
    shouldPlayHeroEnergyTrace({
      pathname: '/',
      hash: '',
      alreadyConsumed: true,
      canAnimate: true,
    }),
    false
  );

  assert.equal(
    shouldPlayHeroEnergyTrace({
      pathname: '/events',
      hash: '',
      alreadyConsumed: false,
      canAnimate: true,
    }),
    false
  );

  assert.equal(
    shouldPlayHeroEnergyTrace({
      pathname: '/',
      hash: '',
      alreadyConsumed: false,
      canAnimate: false,
    }),
    false
  );
});
