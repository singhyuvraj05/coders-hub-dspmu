import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  getRouteDirection,
  normalizePathname,
  ROUTE_ORDER,
  ROUTE_TRANSITION_TIMING,
  shouldTriggerRouteTransition,
} from '../src/routing/routeDirection.ts';

test('E4 route ordering and directional helpers resolve forward and backward cleanly', () => {
  assert.equal(Object.keys(ROUTE_ORDER).length, 8);
  assert.equal(normalizePathname('/events/'), '/events');
  assert.equal(normalizePathname('/'), '/');

  assert.equal(getRouteDirection('/', '/about'), 'forward');
  assert.equal(getRouteDirection('/team', '/achievements'), 'forward');
  assert.equal(getRouteDirection('/achievements', '/join'), 'forward');
  assert.equal(getRouteDirection('/join', '/'), 'backward');
  assert.equal(getRouteDirection('/projects', '/events'), 'backward');
  assert.equal(getRouteDirection('/unknown', '/about'), 'forward');
});

test('E4 eligibility guard blocks initial load, same path, POP history, and paused/reduced states', () => {
  // Initial load / refresh
  assert.equal(
    shouldTriggerRouteTransition({
      isInitialMount: true,
      previousPathname: null,
      nextPathname: '/team',
      navigationType: 'POP',
      canAnimate: true,
    }),
    false
  );
  // Same-page hash navigation or identical link click
  assert.equal(
    shouldTriggerRouteTransition({
      isInitialMount: false,
      previousPathname: '/join',
      nextPathname: '/join',
      navigationType: 'PUSH',
      canAnimate: true,
    }),
    false
  );
  // Browser Back / Forward restoration
  assert.equal(
    shouldTriggerRouteTransition({
      isInitialMount: false,
      previousPathname: '/events',
      nextPathname: '/',
      navigationType: 'POP',
      canAnimate: true,
    }),
    false
  );
  // Motion paused / reduced / hidden tab
  assert.equal(
    shouldTriggerRouteTransition({
      isInitialMount: false,
      previousPathname: '/',
      nextPathname: '/projects',
      navigationType: 'PUSH',
      canAnimate: false,
    }),
    false
  );
  // Genuine forward SPA navigation
  assert.equal(
    shouldTriggerRouteTransition({
      isInitialMount: false,
      previousPathname: '/',
      nextPathname: '/projects',
      navigationType: 'PUSH',
      canAnimate: true,
    }),
    true
  );
});

test('E4 timing envelopes stay inside desktop (300–480ms) and mobile (180–300ms) targets', () => {
  const desktopEnd =
    ROUTE_TRANSITION_TIMING.desktopCyanStartMs +
    ROUTE_TRANSITION_TIMING.desktopCyanDurationMs;
  assert.ok(desktopEnd >= 300 && desktopEnd <= 480);

  const mobileEnd =
    ROUTE_TRANSITION_TIMING.mobileCyanStartMs +
    ROUTE_TRANSITION_TIMING.mobileCyanDurationMs;
  assert.ok(mobileEnd >= 180 && mobileEnd <= 300);
});

test('E4 preserves WebGL isolation, removes INITIALIZING VIEW curtain, keeps lazy inner routes, and covers safety nets', () => {
  const appSrc = readFileSync(
    new URL('../src/App.tsx', import.meta.url),
    'utf8'
  );
  const layoutSrc = readFileSync(
    new URL('../src/components/layout/AppLayout.tsx', import.meta.url),
    'utf8'
  );
  const scrollSrc = readFileSync(
    new URL('../src/components/layout/ScrollManager.tsx', import.meta.url),
    'utf8'
  );
  const navbarSrc = readFileSync(
    new URL('../src/components/layout/Navbar.tsx', import.meta.url),
    'utf8'
  );
  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );

  // HomePage stays eager; inner routes remain lazy; zero pathname key remounting AppLayout
  assert.ok(appSrc.includes("import HomePage from '@/pages/HomePage'"));
  assert.ok(appSrc.includes("lazy(innerRouteLoaders['/team']!)"));
  assert.equal(layoutSrc.includes('key={pathname}'), false);
  assert.equal(layoutSrc.includes('INITIALIZING VIEW'), false);
  assert.ok(layoutSrc.includes('tabIndex={-1}'));

  // ScrollManager waits cleanly for lazy hash anchors and preserves POP scroll restoration
  assert.ok(scrollSrc.includes('MutationObserver'));
  assert.ok(scrollSrc.includes("navigationType !== 'POP'"));

  // Navbar mounts transient signal outside <main> and WebGL stages
  assert.ok(navbarSrc.includes('<RouteSignalOverlay'));
  assert.ok(navbarSrc.includes('prefetchRoute'));

  // InnerHero headline readability from frame 0 + zero will-change + safety-net coverage
  assert.equal(css.includes('will-change:'), false);
  assert.ok(css.includes('e4-ih-line-in'));
  assert.ok(css.includes('opacity: 0.78;'));

  for (const cls of [
    '.e4-signal-ack',
    '.e4-signal-emerald',
    '.e4-signal-cyan',
    '.e4-nav-indicator',
    '.e4-fallback-rail',
  ]) {
    const matches = css.split(cls).length - 1;
    assert.ok(
      matches >= 3,
      `Expected ${cls} in active + reduced-motion + paused safety nets (got ${matches})`
    );
  }
});
