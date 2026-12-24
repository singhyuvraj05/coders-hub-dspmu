import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ABOUT_PAGE_TIMING,
  buildShieldTipRootMargin,
  CLOSING_SECTION_TIMING,
  EVENTS_PAGE_TIMING,
  PROJECTS_PAGE_TIMING,
} from '../src/motion/scrollReveal.ts';

test('E3.4A closing shield lower-tip rootMargin adapts cleanly to standard and short viewports', () => {
  assert.equal(
    buildShieldTipRootMargin(900),
    `0px 0px -${CLOSING_SECTION_TIMING.shieldTipInsetDesktopPx}px 0px`
  );
  assert.equal(
    buildShieldTipRootMargin(720),
    `0px 0px -${CLOSING_SECTION_TIMING.shieldTipInsetDesktopPx}px 0px`
  );
  assert.equal(
    buildShieldTipRootMargin(600),
    `0px 0px -${CLOSING_SECTION_TIMING.shieldTipInsetShortPx}px 0px`
  );

  // Decorative shield convergence stays cleanly inside 1400–1800ms desktop
  assert.ok(
    CLOSING_SECTION_TIMING.totalDesktopMs >= 1400 &&
      CLOSING_SECTION_TIMING.totalDesktopMs <= 1800
  );
  assert.ok(
    CLOSING_SECTION_TIMING.convergenceSparkStartMs >=
      CLOSING_SECTION_TIMING.shieldLowerStartMs +
        CLOSING_SECTION_TIMING.shieldLowerDurationMs -
        120
  );
  assert.ok(
    CLOSING_SECTION_TIMING.primarySweepStartMs >=
      CLOSING_SECTION_TIMING.convergenceSparkStartMs
  );
});

test('E3.4A inner route timing envelopes match editorial, protocol, and stack targets', () => {
  // About Us hero 800–1100ms
  assert.ok(
    ABOUT_PAGE_TIMING.heroTotalDesktopMs >= 800 &&
      ABOUT_PAGE_TIMING.heroTotalDesktopMs <= 1100
  );
  // Events protocol SVG 1000–1400ms
  assert.ok(
    EVENTS_PAGE_TIMING.protocolTotalDesktopMs >= 1000 &&
      EVENTS_PAGE_TIMING.protocolTotalDesktopMs <= 1400
  );
  // Projects exploded stack assembly ~1100–1500ms
  assert.ok(
    PROJECTS_PAGE_TIMING.stackTotalDesktopMs >= 1100 &&
      PROJECTS_PAGE_TIMING.stackTotalDesktopMs <= 1500
  );
});

test('E3.4A route-specific reveal IDs do not collide with homepage IDs and CSS covers safety nets', () => {
  const aboutSrc = readFileSync(
    new URL('../src/components/sections/about/AboutSections.tsx', import.meta.url),
    'utf8'
  );
  const eventsSrc = readFileSync(
    new URL('../src/components/sections/events/EventsSections.tsx', import.meta.url),
    'utf8'
  );
  const projectsSrc = readFileSync(
    new URL('../src/components/sections/projects/ProjectsSections.tsx', import.meta.url),
    'utf8'
  );

  // Verify inner routes use distinct route-prefixed IDs
  assert.ok(aboutSrc.includes("heroMotionId=\"about-hero\""));
  assert.ok(eventsSrc.includes("heroMotionId=\"events-page-hero\""));
  assert.ok(projectsSrc.includes("heroMotionId=\"projects-page-hero\""));
  assert.equal(eventsSrc.includes("sectionId: 'events-header'"), false);
  assert.equal(projectsSrc.includes("sectionId: 'projects-flagship'"), false);

  // Verify CSS uses data-shield-reveal for decoupled closing tip traces and covers safety nets
  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );
  assert.ok(css.includes('[data-shield-reveal="revealing"] .e3-close-trace-crown'));
  assert.ok(css.includes('[data-shield-reveal="revealing"] .e3-close-tip-spark'));
  assert.equal(css.includes('will-change:'), false);

  for (const cls of [
    '.e3-close-crown-origin',
    '.e3-close-tip-spark',
    '.e3-close-atmosphere-pulse',
    '.e3-tl-spine-seg',
    '.e3-proto-signal',
    '.e3-proto-node-ping',
    '.e3-stack-layer-data',
    '.e3-stack-layer-service',
    '.e3-stack-layer-interface',
    '.e3-stack-signal',
    '.e3-banner',
  ]) {
    const matches = css.split(cls).length - 1;
    assert.ok(
      matches >= 3,
      `Expected ${cls} in active + reduced-motion + paused safety nets (got ${matches})`
    );
  }
});
