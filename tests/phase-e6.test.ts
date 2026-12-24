import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ATMOSPHERE_TIMING,
  BLUEPRINT_GRID_CELL_PX,
  clampAtmosphereOffset,
  dampAtmosphereValue,
  ROUTE_ATMOSPHERE_PROFILES,
  supportsFinePointerAtmosphere,
  type AtmosphereRoute,
} from '../src/motion/atmosphere.ts';

const ALL_ROUTES: AtmosphereRoute[] = [
  'home',
  'about',
  'events',
  'projects',
  'team',
  'achievements',
  'gallery',
  'join',
];

const PAGE_FILES: Record<AtmosphereRoute, string> = {
  home: '../src/pages/HomePage.tsx',
  about: '../src/pages/AboutPage.tsx',
  events: '../src/pages/EventsPage.tsx',
  projects: '../src/pages/ProjectsPage.tsx',
  team: '../src/pages/TeamPage.tsx',
  achievements: '../src/pages/AchievementsPage.tsx',
  gallery: '../src/pages/GalleryPage.tsx',
  join: '../src/pages/JoinPage.tsx',
};

test('E6 route atmosphere profiles stay inside approved timing, opacity, and 64px lattice bounds', () => {
  assert.equal(BLUEPRINT_GRID_CELL_PX, 64);

  for (const route of ALL_ROUTES) {
    const profile = ROUTE_ATMOSPHERE_PROFILES[route];
    assert.equal(profile.route, route);
    assert.ok(profile.ambientDrifts.length >= 1, `${route} should keep at least one calm drift`);

    for (const drift of profile.ambientDrifts) {
      assert.ok(
        drift.durationSec >= ATMOSPHERE_TIMING.minDriftSec &&
          drift.durationSec <= ATMOSPHERE_TIMING.maxDriftSec,
        `${drift.id} drift duration ${drift.durationSec}s out of 18-36s range`
      );
      assert.ok(
        drift.peakOpacity > 0 && drift.peakOpacity <= 0.08,
        `${drift.id} opacity ${drift.peakOpacity} exceeds restrained ceiling`
      );
    }

    for (const signal of profile.gridSignals) {
      const visibleSec = signal.cycleSec * ATMOSPHERE_TIMING.signalActiveFraction;
      assert.ok(
        visibleSec >= ATMOSPHERE_TIMING.minSignalVisibleSec &&
          visibleSec <= ATMOSPHERE_TIMING.maxSignalVisibleSec,
        `${signal.id} visible duration ${visibleSec.toFixed(2)}s out of 1.4-3.0s range`
      );
      assert.equal(signal.spanPx % BLUEPRINT_GRID_CELL_PX, 0);
      if (signal.axis === 'v') {
        assert.equal(
          signal.anchorEdge,
          'left',
          `${signal.id} vertical signal must anchor left for exact 64px alignment`
        );
      }
      if (signal.nodeLatticeLeft !== undefined) {
        assert.ok(signal.nodeLatticeTop !== undefined);
        assert.ok(Number.isInteger(signal.nodeLatticeLeft));
        assert.ok(Number.isInteger(signal.nodeLatticeTop));
      }
    }
  }

  // Gallery stays quietest; 3D/topology-heavy routes omit competing pointer light
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.gallery.gridSignals.length, 0);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.gallery.pointerEnabled, false);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.achievements.pointerEnabled, false);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.join.pointerEnabled, false);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.team.pointerEnabled, false);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.about.pointerEnabled, false);

  // Subtle pointer wash enabled selectively only on home, events, and projects
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.home.pointerEnabled, true);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.events.pointerEnabled, true);
  assert.equal(ROUTE_ATMOSPHERE_PROFILES.projects.pointerEnabled, true);
});

test('E6 fine-pointer capability gating, offset clamping, and damping behave safely', () => {
  assert.equal(
    supportsFinePointerAtmosphere({
      pointerEnabled: true,
      canAnimate: true,
      isDesktopWidth: true,
      hasFinePointer: true,
      canHover: true,
    }),
    true
  );

  // Any false condition disables pointer-responsive atmosphere
  for (const key of [
    'pointerEnabled',
    'canAnimate',
    'isDesktopWidth',
    'hasFinePointer',
    'canHover',
  ] as const) {
    assert.equal(
      supportsFinePointerAtmosphere({
        pointerEnabled: true,
        canAnimate: true,
        isDesktopWidth: true,
        hasFinePointer: true,
        canHover: true,
        [key]: false,
      }),
      false,
      `Expected false when ${key} is false`
    );
  }

  assert.equal(clampAtmosphereOffset(2.5, 40), 40);
  assert.equal(clampAtmosphereOffset(-3, 40), -40);
  assert.equal(clampAtmosphereOffset(0.5, 40), 20);
  assert.equal(clampAtmosphereOffset(Number.NaN, 40), 0);

  const step1 = dampAtmosphereValue(0, 40, 0.1);
  assert.ok(step1 > 0 && step1 < 40);
  assert.equal(step1, 4);
  assert.equal(dampAtmosphereValue(Number.NaN, 10, 0.1), 0);
});

test('E6 mounts one AtmosphericBackdrop per route, cleans up observers/listeners, and enforces CSS safety nets', () => {
  for (const route of ALL_ROUTES) {
    const pageSrc = readFileSync(new URL(PAGE_FILES[route], import.meta.url), 'utf8');
    const backdropMatches = pageSrc.split('<AtmosphericBackdrop').length - 1;
    assert.equal(
      backdropMatches,
      1,
      `Expected exactly 1 AtmosphericBackdrop in ${route}, got ${backdropMatches}`
    );
    assert.ok(pageSrc.includes(`<AtmosphericBackdrop route="${route}" />`));
    // Ensure raw duplicate page-level blueprint div was replaced
    assert.equal(pageSrc.includes('technical-blueprint-grid'), false);
  }

  const backdropSrc = readFileSync(
    new URL('../src/components/layout/AtmosphericBackdrop.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(backdropSrc.includes('aria-hidden="true"'));
  assert.ok(backdropSrc.includes('pointer-events-none'));
  assert.ok(backdropSrc.includes('IntersectionObserver'));
  assert.ok(backdropSrc.includes('observer.disconnect()'));
  assert.ok(backdropSrc.includes("removeEventListener('pointermove'"));
  assert.ok(backdropSrc.includes("removeEventListener('pointerleave'"));
  assert.ok(backdropSrc.includes('cancelAnimationFrame'));
  assert.ok(backdropSrc.includes('passive: true'));
  assert.ok(backdropSrc.includes('useMotionPreference'));

  const heroSrc = readFileSync(
    new URL('../src/components/sections/home/HeroSection.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(heroSrc.includes('e6-hero-rim-drift'));
  assert.ok(heroSrc.includes('data-atmo-hero="true"'));

  const termSrc = readFileSync(
    new URL(
      '../src/components/sections/home/InteractiveTerminalSection.tsx',
      import.meta.url
    ),
    'utf8'
  );
  assert.ok(termSrc.includes("const MOBILE_PLACEHOLDER = 'Type a command…';"));
  assert.ok(
    termSrc.includes(
      'const DESKTOP_PLACEHOLDER = "enter command (try \'whoami\' or \'open events\')...";'
    )
  );
  assert.ok(termSrc.includes("matchMedia('(max-width: 639px)')"));
  assert.ok(termSrc.includes("removeEventListener('change', onChange)"));

  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );
  assert.equal(css.includes('will-change:'), false);

  const e6Start = css.indexOf('Phase E6 — Atmospheric Depth');
  assert.ok(e6Start > 0);
  const e6Block = css.slice(e6Start);
  assert.equal(e6Block.includes('filter: blur'), false);
  assert.equal(e6Block.includes('backdrop-filter'), false);
  assert.equal(e6Block.includes('box-shadow'), false);
  assert.ok(e6Block.includes('@media (max-width: 767px)'));
  assert.ok(e6Block.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(e6Block.includes('html[data-motion-state="paused"]'));
  assert.ok(e6Block.includes('html[data-motion-state="reduced"]'));
  assert.ok(e6Block.includes('html[data-tab-hidden="true"]'));
  assert.ok(e6Block.includes('[data-atmo-inview="false"]'));

  for (const cls of [
    '.e6-hero-rim-drift',
    '.e6-atmo-drift',
    '.e6-grid-sig',
    '.e6-grid-node',
    '.e6-atmo-pointer',
  ]) {
    const matches = e6Block.split(cls).length - 1;
    assert.ok(
      matches >= 5,
      `Expected ${cls} in active + mobile + reduced + paused + hidden blocks (got ${matches})`
    );
  }
});
