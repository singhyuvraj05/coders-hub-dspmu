import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DISCIPLINES_SECTION_TIMING,
  formatVerifiedStatValue,
  INTRO_SECTION_TIMING,
  isMeaningfulViewportEntry,
  resolveEffectiveRevealPhase,
  shouldRevealImmediately,
} from '../src/motion/scrollReveal.ts';

test('scroll reveal eligibility handles immediate visibility for hash targets, repeat visits, paused/reduced, and missing IO', () => {
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'club-introduction',
      currentHash: '',
      alreadyRevealed: false,
      canAnimate: true,
      observerSupported: true,
    }),
    false
  );

  // Direct anchor target renders immediately without pending hidden frame
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'club-introduction',
      currentHash: '#club-introduction',
      alreadyRevealed: false,
      canAnimate: true,
      observerSupported: true,
    }),
    true
  );

  // Unrelated anchor does not prematurely bypass non-target section observation
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'disciplines',
      currentHash: '#club-introduction',
      alreadyRevealed: false,
      canAnimate: true,
      observerSupported: true,
    }),
    false
  );

  // Already revealed (SPA return), paused/reduced, or no IntersectionObserver
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'club-introduction',
      currentHash: '',
      alreadyRevealed: true,
      canAnimate: true,
      observerSupported: true,
    }),
    true
  );
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'club-introduction',
      currentHash: '',
      alreadyRevealed: false,
      canAnimate: false,
      observerSupported: true,
    }),
    true
  );
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'club-introduction',
      currentHash: '',
      alreadyRevealed: false,
      canAnimate: true,
      observerSupported: false,
    }),
    true
  );
});

test('viewport entry check gates on leading edge (80-88%) and handles sections taller than viewport', () => {
  // Not intersecting
  assert.equal(
    isMeaningfulViewportEntry({
      isIntersecting: false,
      intersectionRatio: 0.2,
      boundingClientRect: { top: 400, height: 600 },
      viewportHeight: 800,
    }),
    false
  );

  // Element peeking at 98% or 90% of viewport must NOT fire prematurely
  assert.equal(
    isMeaningfulViewportEntry({
      isIntersecting: true,
      intersectionRatio: 0.03,
      boundingClientRect: { top: 785, height: 500 },
      viewportHeight: 800,
    }),
    false
  );
  assert.equal(
    isMeaningfulViewportEntry({
      isIntersecting: true,
      intersectionRatio: 0.1,
      boundingClientRect: { top: 720, height: 500 },
      viewportHeight: 800,
    }),
    false
  );

  // Leading edge crossed inside default 84% line (672px on 800px viewport)
  assert.equal(
    isMeaningfulViewportEntry({
      isIntersecting: true,
      intersectionRatio: 0.16,
      boundingClientRect: { top: 660, height: 500 },
      viewportHeight: 800,
    }),
    true
  );

  // Tall mobile section whose ratio stays very low still triggers cleanly past 84%
  assert.equal(
    isMeaningfulViewportEntry({
      isIntersecting: true,
      intersectionRatio: 0.02,
      boundingClientRect: { top: 640, height: 1800 },
      viewportHeight: 800,
    }),
    true
  );
});

test('resolveEffectiveRevealPhase forces immediate revealed state when paused or reduced', () => {
  assert.equal(resolveEffectiveRevealPhase('pending', true), 'pending');
  assert.equal(resolveEffectiveRevealPhase('revealing', true), 'revealing');
  assert.equal(resolveEffectiveRevealPhase('pending', false), 'revealed');
  assert.equal(resolveEffectiveRevealPhase('revealing', false), 'revealed');
});

test('statistics formatter keeps unverified entries as em dash and timing envelopes remain bounded', () => {
  assert.equal(formatVerifiedStatValue(null), '—');
  assert.equal(formatVerifiedStatValue(''), '—');
  assert.equal(formatVerifiedStatValue(42), '42');
  assert.equal(formatVerifiedStatValue('2024'), '2024');

  assert.ok(INTRO_SECTION_TIMING.totalDesktopMs <= 1400);
  assert.ok(INTRO_SECTION_TIMING.totalMobileMs < INTRO_SECTION_TIMING.totalDesktopMs);
  assert.ok(DISCIPLINES_SECTION_TIMING.totalDesktopMs <= 1400);
  assert.equal(DISCIPLINES_SECTION_TIMING.cardRowDelaysDesktopMs.length, 4);
  assert.ok(
    DISCIPLINES_SECTION_TIMING.cardRowDelaysDesktopMs[3] <= 400
  );
});
