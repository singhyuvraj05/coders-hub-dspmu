import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ACHIEVEMENTS_SECTION_TIMING,
  buildPixelRootMargin,
  CLOSING_SECTION_TIMING,
  evaluateViewportRevealState,
  GALLERY_SECTION_TIMING,
  isNearDocumentBottom,
  TEAM_SECTION_TIMING,
} from '../src/motion/scrollReveal.ts';

test('E3.3 pixel rootMargin scales accurately across portrait, landscape, and clamped viewports', () => {
  // 1440×900 desktop at 0.84 -> 16% of 900 = 144px
  assert.equal(buildPixelRootMargin(900, 0.84), '0px 0px -144px 0px');
  // 1280×720 short laptop at 0.85 -> 15% of 720 = 108px
  assert.equal(buildPixelRootMargin(720, 0.85), '0px 0px -108px 0px');
  // 390×844 portrait mobile at 0.83 -> 17% of 844 = 143px
  assert.equal(buildPixelRootMargin(844, 0.83), '0px 0px -143px 0px');
  // 1920×1080 desktop at 0.82 -> 18% of 1080 = 194px
  assert.equal(buildPixelRootMargin(1080, 0.82), '0px 0px -194px 0px');
  // Clamping out-of-range ratios inside 80-88%
  assert.equal(buildPixelRootMargin(1000, 0.95), '0px 0px -120px 0px');
  assert.equal(buildPixelRootMargin(1000, 0.7), '0px 0px -200px 0px');
});

test('E3.3 max-scroll-position bottom reveal triggers Closing CTA cleanly without triggering offscreen elements', () => {
  assert.equal(
    isNearDocumentBottom({
      scrollY: 4100,
      viewportHeight: 900,
      scrollHeight: 5000,
    }),
    true
  );
  assert.equal(
    isNearDocumentBottom({
      scrollY: 3900,
      viewportHeight: 900,
      scrollHeight: 5000,
    }),
    false
  );

  // Near bottom and element top is visibly inside viewport (860 < 900), even though > 82% line (738)
  assert.equal(
    evaluateViewportRevealState({
      top: 860,
      bottom: 1380,
      viewportHeight: 900,
      triggerLineRatio: 0.82,
      allowBottomReveal: true,
      nearDocumentBottom: true,
    }),
    'reveal'
  );

  // Same position when NOT near bottom stays waiting
  assert.equal(
    evaluateViewportRevealState({
      top: 860,
      bottom: 1380,
      viewportHeight: 900,
      triggerLineRatio: 0.82,
      allowBottomReveal: true,
      nearDocumentBottom: false,
    }),
    'wait'
  );

  // Still strictly below viewport bottom remains waiting even at max scroll
  assert.equal(
    evaluateViewportRevealState({
      top: 940,
      bottom: 1400,
      viewportHeight: 900,
      triggerLineRatio: 0.82,
      allowBottomReveal: true,
      nearDocumentBottom: true,
    }),
    'wait'
  );
});

test('E3.3 timing contracts match approved choreography envelopes for Sections 06-09', () => {
  // Section 06: Team portrait formation 750–950ms desktop, 65–90ms stagger, hover scale <= 1.025
  const teamEnd =
    3 * TEAM_SECTION_TIMING.cardStaggerDesktopMs +
    TEAM_SECTION_TIMING.roleOffsetMs +
    TEAM_SECTION_TIMING.roleDurationMs;
  assert.equal(teamEnd, TEAM_SECTION_TIMING.totalDesktopMs);
  assert.ok(teamEnd >= 750 && teamEnd <= 950);
  assert.ok(
    TEAM_SECTION_TIMING.cardStaggerDesktopMs >= 65 &&
      TEAM_SECTION_TIMING.cardStaggerDesktopMs <= 90
  );
  assert.ok(TEAM_SECTION_TIMING.maxPortraitHoverScale <= 1.025);

  // Section 07: Milestones ledger 650–900ms desktop
  const milestonesEnd =
    2 * ACHIEVEMENTS_SECTION_TIMING.rowStaggerDesktopMs +
    ACHIEVEMENTS_SECTION_TIMING.awardOffsetMs +
    ACHIEVEMENTS_SECTION_TIMING.awardDurationMs;
  assert.equal(milestonesEnd, ACHIEVEMENTS_SECTION_TIMING.totalDesktopMs);
  assert.ok(milestonesEnd >= 650 && milestonesEnd <= 900);

  // Section 08: Primary gallery reveal 900–1150ms desktop
  const galleryPrimaryEnd =
    GALLERY_SECTION_TIMING.primaryIndexDelayMs +
    GALLERY_SECTION_TIMING.primaryIndexDurationMs;
  assert.equal(galleryPrimaryEnd, GALLERY_SECTION_TIMING.primaryTotalDesktopMs);
  assert.ok(galleryPrimaryEnd >= 900 && galleryPrimaryEnd <= 1150);

  // Section 09: Closing signature refined in E3.4A to 1400–1800ms desktop / ~1100ms mobile
  const closingEnd =
    CLOSING_SECTION_TIMING.primarySweepStartMs +
    CLOSING_SECTION_TIMING.primarySweepDurationMs;
  assert.equal(closingEnd, CLOSING_SECTION_TIMING.totalDesktopMs);
  assert.ok(closingEnd >= 1400 && closingEnd <= 1800);
  assert.ok(
    CLOSING_SECTION_TIMING.totalMobileMs >= 850 &&
      CLOSING_SECTION_TIMING.totalMobileMs <= 1100
  );
});

test('E3.3 CSS contains zero infinite animations, zero permanent will-change, and covers all E3.3 classes in safety nets', () => {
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
    '.e3-team-card',
    '.e3-team-role',
    '.e3-ms-trace',
    '.e3-ms-award',
    '.e3-gal-shutter',
    '.e3-gal-primary',
    '.e3-close-trace-crown',
    '.e3-close-trace-lower',
    '.e3-close-headline',
    '.e3-close-cta-sweep',
  ]) {
    // At minimum: active rule + prefers-reduced-motion + paused/reduced/tab-hidden :is() block
    const matches = css.split(cls).length - 1;
    assert.ok(
      matches >= 3,
      `Expected ${cls} in active + reduced-motion + paused safety nets (got ${matches})`
    );
  }
});
