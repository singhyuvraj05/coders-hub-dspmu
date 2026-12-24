import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  buildTriggerRootMargin,
  DISCIPLINES_SECTION_TIMING,
  evaluateViewportRevealState,
  EVENTS_SECTION_TIMING,
  INTRO_LEDGER_TIMING,
  INTRO_SECTION_TIMING,
  matchesHashTarget,
  PROJECTS_SECTION_TIMING,
  shouldRevealImmediately,
} from '../src/motion/scrollReveal.ts';

test('E3.2 viewport leading-edge evaluator stays within 80-88% and recovers fast-scrolled elements', () => {
  // Element still below 84% line (672px on 800px viewport)
  assert.equal(
    evaluateViewportRevealState({
      top: 720,
      bottom: 920,
      viewportHeight: 800,
    }),
    'wait'
  );

  // Leading edge exactly entering 84% line
  assert.equal(
    evaluateViewportRevealState({
      top: 672,
      bottom: 900,
      viewportHeight: 800,
    }),
    'reveal'
  );

  // Element jumped completely above viewport during fast scroll -> immediate revealed state
  assert.equal(
    evaluateViewportRevealState({
      top: -420,
      bottom: -20,
      viewportHeight: 800,
    }),
    'scrolled-past'
  );

  // Root margin helper clamps out-of-range ratios safely into 80-88%
  assert.equal(buildTriggerRootMargin(0.95), '0px 0px -12% 0px');
  assert.equal(buildTriggerRootMargin(0.7), '0px 0px -20% 0px');
  assert.equal(buildTriggerRootMargin(0.84), '0px 0px -16% 0px');
  assert.equal(buildTriggerRootMargin(0.85), '0px 0px -15% 0px');
});

test('E3.2 hashTargets immediately reveal decoupled child groups under parent anchor', () => {
  assert.equal(
    matchesHashTarget('#club-introduction', 'intro-ledger', ['club-introduction']),
    true
  );
  assert.equal(
    matchesHashTarget('#disciplines', 'discipline-competitive', ['disciplines']),
    true
  );
  assert.equal(
    matchesHashTarget('#club-introduction', 'events-featured', ['events-preview']),
    false
  );
  assert.equal(
    shouldRevealImmediately({
      sectionId: 'intro-ledger',
      hashTargets: ['club-introduction'],
      currentHash: '#club-introduction',
      alreadyRevealed: false,
      canAnimate: true,
      observerSupported: true,
    }),
    true
  );
});

test('E3.2 statistics ledger timing is authoritative, matches mirrors, and stays in 650-850ms desktop envelope', () => {
  const lastCellDesktopStart =
    INTRO_LEDGER_TIMING.cellStartMs +
    3 * INTRO_LEDGER_TIMING.cellStaggerDesktopMs;
  const lastCellDesktopEnd = Math.max(
    lastCellDesktopStart +
      INTRO_LEDGER_TIMING.barOffsetMs +
      INTRO_LEDGER_TIMING.barDurationMs,
    lastCellDesktopStart +
      INTRO_LEDGER_TIMING.headOffsetMs +
      INTRO_LEDGER_TIMING.headDurationMs,
    lastCellDesktopStart +
      INTRO_LEDGER_TIMING.iconSparkOffsetMs +
      INTRO_LEDGER_TIMING.iconSparkDurationMs,
    lastCellDesktopStart +
      INTRO_LEDGER_TIMING.valueOffsetMs +
      INTRO_LEDGER_TIMING.valueDurationMs
  );

  assert.equal(lastCellDesktopEnd, INTRO_LEDGER_TIMING.totalDesktopMs);
  assert.ok(
    lastCellDesktopEnd >= 650 && lastCellDesktopEnd <= 850,
    `Expected ledger total ${lastCellDesktopEnd}ms inside 650–850ms`
  );

  // INTRO_SECTION_TIMING mirrors remain strictly aligned (no E3.1 discrepancy)
  assert.equal(
    INTRO_SECTION_TIMING.ledgerBorderDelayMs,
    INTRO_LEDGER_TIMING.borderSignalDelayMs
  );
  assert.equal(
    INTRO_SECTION_TIMING.ledgerCellStartMs,
    INTRO_LEDGER_TIMING.cellStartMs
  );
  assert.equal(
    INTRO_SECTION_TIMING.ledgerCellStaggerMs,
    INTRO_LEDGER_TIMING.cellStaggerDesktopMs
  );
});

test('E3.2 Events and Projects timing envelopes match phase art direction and CSS safety nets cover all classes', () => {
  // Section 03 coherent desktop groups inside ~850–1100ms
  assert.ok(
    EVENTS_SECTION_TIMING.featuredTotalDesktopMs >= 850 &&
      EVENTS_SECTION_TIMING.featuredTotalDesktopMs <= 1100
  );
  assert.ok(
    EVENTS_SECTION_TIMING.ledgerRowTotalDesktopMs >= 850 &&
      EVENTS_SECTION_TIMING.ledgerRowTotalDesktopMs <= 1100
  );
  assert.ok(
    DISCIPLINES_SECTION_TIMING.cardTriggerLineRatio >= 0.8 &&
      DISCIPLINES_SECTION_TIMING.cardTriggerLineRatio <= 0.88
  );

  // Section 04 flagship single-pass sweep ends before reveal completion
  const flagshipSweepEnd =
    PROJECTS_SECTION_TIMING.flagshipSweepDelayMs +
    PROJECTS_SECTION_TIMING.flagshipSweepDurationMs;
  assert.ok(flagshipSweepEnd < PROJECTS_SECTION_TIMING.flagshipTotalDesktopMs);

  const alphaSweepEnd =
    PROJECTS_SECTION_TIMING.supportingAlphaSweepDelayMs +
    PROJECTS_SECTION_TIMING.supportingAlphaSweepDurationMs;
  assert.ok(alphaSweepEnd <= 800);

  // Verify surfaces.css contains zero infinite e3-* animations and zero permanent will-change
  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );
  assert.equal(css.includes('will-change:'), false);
  const e3AnimLines = css
    .split(/\r?\n/)
    .filter((line) => /animation:\s*e3-/.test(line));
  assert.ok(e3AnimLines.length > 0);
  for (const line of e3AnimLines) {
    assert.equal(
      line.includes('infinite'),
      false,
      `Found forbidden infinite animation on e3 selector: ${line}`
    );
  }
  for (const cls of [
    '.e3-header-rule-pulse',
    '.e3-ledger-signal',
    '.e3-ev-row-trace',
    '.e3-proj-sweep',
    '.e3-media-corner',
    '.e3-ev-badge',
    '.e3-proj-tag',
    '.e3-proj-beta-foot',
  ]) {
    const matches = css.split(cls).length - 1;
    assert.ok(
      matches >= 5,
      `Expected ${cls} in base + prefers-reduced-motion + paused + reduced + tab-hidden safety nets (got ${matches})`
    );
  }
});
