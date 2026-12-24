import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ACHIEVEMENTS_PAGE_TIMING,
  GALLERY_PAGE_TIMING,
  JOIN_PAGE_TIMING,
  TEAM_PAGE_TIMING,
} from '../src/motion/scrollReveal.ts';

test('E3.4B timing constants stay inside approved pacing envelopes', () => {
  // Team portrait stagger 55–80ms
  assert.ok(
    TEAM_PAGE_TIMING.cardStaggerDesktopMs >= 55 &&
      TEAM_PAGE_TIMING.cardStaggerDesktopMs <= 80
  );
  assert.ok(
    TEAM_PAGE_TIMING.heroTotalDesktopMs >= 800 &&
      TEAM_PAGE_TIMING.heroTotalDesktopMs <= 1400
  );
  assert.equal(TEAM_PAGE_TIMING.cardTriggerLineRatio, 0.83);

  // Achievements exhibition timing
  assert.equal(ACHIEVEMENTS_PAGE_TIMING.exhibitionTriggerLineRatio, 0.83);
  assert.ok(
    ACHIEVEMENTS_PAGE_TIMING.cardStaggerDesktopMs >= 55 &&
      ACHIEVEMENTS_PAGE_TIMING.cardStaggerDesktopMs <= 120
  );

  // Gallery contact sheet timing
  assert.ok(
    GALLERY_PAGE_TIMING.featuredShutterDurationMs >= 380 &&
      GALLERY_PAGE_TIMING.featuredShutterDurationMs <= 680
  );
  assert.ok(
    GALLERY_PAGE_TIMING.thumbStaggerDesktopMs >= 35 &&
      GALLERY_PAGE_TIMING.thumbStaggerDesktopMs <= 80
  );

  // Join journey timing
  assert.ok(
    JOIN_PAGE_TIMING.closingShieldTotalDesktopMs >= 900 &&
      JOIN_PAGE_TIMING.closingShieldTotalDesktopMs <= 1600
  );
  assert.equal(JOIN_PAGE_TIMING.onboardingTriggerLineRatio, 0.83);
});

test('E3.4B routes use isolated IDs, filter latches, hash targets, and preserve WebGL stages', () => {
  const teamSrc = readFileSync(
    new URL('../src/components/sections/team/TeamSections.tsx', import.meta.url),
    'utf8'
  );
  const memberCardSrc = readFileSync(
    new URL('../src/components/ui/MemberProfileCard.tsx', import.meta.url),
    'utf8'
  );
  const achSrc = readFileSync(
    new URL(
      '../src/components/sections/achievements/AchievementsSections.tsx',
      import.meta.url
    ),
    'utf8'
  );
  const galSrc = readFileSync(
    new URL(
      '../src/components/sections/gallery/GallerySections.tsx',
      import.meta.url
    ),
    'utf8'
  );
  const joinSrc = readFileSync(
    new URL('../src/components/sections/join/JoinSections.tsx', import.meta.url),
    'utf8'
  );

  // Isolated route-prefixed IDs (no collision with homepage team-member-*, milestone-*, gallery-*)
  assert.ok(teamSrc.includes('heroMotionId="team-page-hero"'));
  assert.ok(teamSrc.includes('team-page-member-'));
  assert.equal(teamSrc.includes('team-member-'), false);
  assert.ok(teamSrc.includes('hasFiltered'));
  assert.ok(memberCardSrc.includes('forceRevealed'));

  assert.ok(achSrc.includes('heroMotionId="achievements-page-hero"'));
  assert.ok(achSrc.includes('timelineIdPrefix="achievements-milestone"'));
  assert.ok(achSrc.includes('hasFiltered'));
  assert.ok(achSrc.includes('<LegacyTrophyStage />'));

  assert.ok(galSrc.includes("sectionId: 'gallery-page-hero'"));
  assert.ok(galSrc.includes("hashTargets: ['captured-moments']"));
  assert.ok(galSrc.includes('isFeatured = item.aspect === \'21/9\' || index === 0'));
  assert.ok(galSrc.includes('hasFiltered'));

  assert.ok(joinSrc.includes("sectionId: 'join-page-hero'"));
  assert.ok(joinSrc.includes("hashTargets: ['onboarding']"));
  assert.ok(joinSrc.includes("hashTargets: ['channels']"));
  assert.ok(joinSrc.includes('<DigitalGatewayStage isCtaEngaged={isPrimaryCtaEngaged} />'));
});

test('E3.4B CSS keeps zero will-change, preserves opacity-80 hero frames, and covers safety nets', () => {
  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );

  assert.equal(css.includes('will-change:'), false);
  assert.ok(css.includes('.e3-gp-hero-frame'));
  assert.ok(css.includes('opacity: 0.8 !important;'));

  // Zero infinite E3 animations introduced in Phase E3.4B block
  const e34bStart = css.indexOf('Phase E3.4B');
  assert.ok(e34bStart > 0);
  const e34bEnd = css.indexOf('Phase E4', e34bStart);
  const e34bBlock = css.slice(
    e34bStart,
    e34bEnd > 0 ? e34bEnd : css.indexOf('@media (min-width: 1024px)', e34bStart)
  );
  assert.equal(e34bBlock.includes('infinite'), false);

  for (const cls of [
    '.e3-tp-card',
    '.e3-tp-aperture',
    '.e3-tp-center-ping',
    '.e3-ach-flagship',
    '.e3-ach-card',
    '.e3-ach-row',
    '.e3-ach-trace',
    '.e3-ach-sheen',
    '.e3-gp-hero-frame',
    '.e3-gp-featured',
    '.e3-gp-thumb',
    '.e3-gp-collection',
    '.e3-jp-benefit',
    '.e3-jp-onboard-rail',
    '.e3-jp-step-card',
    '.e3-jp-portal',
    '.e3-jp-status',
    '.e3-jp-close-trace',
  ]) {
    const matches = css.split(cls).length - 1;
    assert.ok(
      matches >= 3,
      `Expected ${cls} in active + reduced-motion + paused safety nets (got ${matches})`
    );
  }
});
