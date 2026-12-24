import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('F1 scopes Home hero poster preload strictly to root pathname', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(
    /<link[^>]*developer-core-poster\.png/.test(html),
    false,
    'Static unconditional preload tag triggers unused-preload warnings on inner routes'
  );
  assert.ok(html.includes("window.location.pathname === '/'"));
  assert.ok(html.includes('/assets/shield/developer-core-poster.png'));
  assert.ok(html.includes("fetchpriority', 'high'"));
});

test('F1 enforces universal rapid-scroll legibility floor after E3 pending blocks', () => {
  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );

  const f1Idx = css.indexOf('Phase F1: Universal rapid-scroll legibility floor');
  const e34aPendingIdx = css.indexOf('[data-reveal="pending"] .e3-grid-card');
  const reducedIdx = css.indexOf('/* Unconditional visibility safety net');

  assert.ok(f1Idx > e34aPendingIdx, 'F1 legibility floor must follow E3.4A/B pending blocks');
  assert.ok(f1Idx < reducedIdx, 'F1 floor must stay ahead of reduced-motion !important nets');

  for (const keyframe of [
    'e3-eyebrow-enter',
    'e3-narrative-enter',
    'e3-shell-enter',
    'e3-team-card-enter',
    'e3-ms-slide-left',
    'e3-ms-slide-right',
  ]) {
    const start = css.indexOf(`@keyframes ${keyframe}`);
    assert.ok(start > -1);
    const block = css.slice(start, css.indexOf('}', css.indexOf('from', start)) + 1);
    assert.equal(
      /opacity:\s*0\s*;/.test(block),
      false,
      `${keyframe} must not start at opacity: 0 during rapid scroll`
    );
  }
});

test('F1 improves mobile/tablet touch target heights across shared controls', () => {
  const navbar = readFileSync(
    new URL('../src/components/layout/Navbar.tsx', import.meta.url),
    'utf8'
  );
  assert.equal(navbar.includes('min-h-[40px]'), false);
  assert.ok(navbar.includes('min-h-[44px]'));

  const achModal = readFileSync(
    new URL('../src/components/ui/AchievementDetailModal.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(achModal.includes('w-11 h-11'));

  const footer = readFileSync(
    new URL('../src/components/layout/Footer.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(footer.includes('min-h-[40px] sm:min-h-[32px]'));

  const motionToggle = readFileSync(
    new URL('../src/components/ui/MotionToggleButton.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(motionToggle.includes('min-h-[40px] sm:min-h-[32px]'));

  const terminal = readFileSync(
    new URL(
      '../src/components/sections/home/InteractiveTerminalSection.tsx',
      import.meta.url
    ),
    'utf8'
  );
  assert.ok(terminal.includes('min-h-[44px]'));
});
