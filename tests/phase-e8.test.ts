import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('E8 trophyShaders.ts uses ascending GLSL smoothstep edges everywhere', () => {
  const src = readFileSync(
    new URL(
      '../src/components/visualizations/trophy/trophyShaders.ts',
      import.meta.url
    ),
    'utf8'
  );

  // Confirm known descending calls were converted to ascending equivalents
  assert.equal(src.includes('smoothstep(0.42, 0.22,'), false);
  assert.equal(src.includes('smoothstep(emHead + 0.03, emHead - 0.30,'), false);
  assert.ok(src.includes('(1.0 - smoothstep(0.22, 0.42, vUv.y))'));
  assert.ok(src.includes('(1.0 - smoothstep(emHead - 0.30, emHead + 0.03, fissureY))'));

  // Guard all numeric literal smoothstep pairs
  const re = /smoothstep\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*,/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(src)) !== null) {
    const e0 = Number(match[1]);
    const e1 = Number(match[2]);
    assert.ok(e0 < e1, `Found non-ascending smoothstep(${e0}, ${e1}) in trophyShaders.ts`);
  }
});

test('E8 fixes FilterBar jitter, InnerHero rail compactness, Join wrapping, rapid-scroll legibility, and per-signal observation', () => {
  const filterSrc = readFileSync(
    new URL('../src/components/ui/FilterBar.tsx', import.meta.url),
    'utf8'
  );
  // Active square must always stay mounted (opacity toggled, never conditionally inserted)
  assert.equal(filterSrc.includes('{isActive ? ('), false);
  assert.ok(filterSrc.includes('opacity-100'));
  assert.ok(filterSrc.includes('opacity-0'));

  const innerHeroSrc = readFileSync(
    new URL('../src/components/ui/InnerHero.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(innerHeroSrc.includes('compactVerticalRail'));

  const joinSrc = readFileSync(
    new URL('../src/components/sections/join/JoinSections.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(joinSrc.includes('min-[1520px]:flex-row'));
  assert.ok(joinSrc.includes('whitespace-nowrap'));

  const revealHookSrc = readFileSync(
    new URL('../src/motion/useScrollReveal.ts', import.meta.url),
    'utf8'
  );
  assert.ok(revealHookSrc.includes('setTimeout(evaluateNode, 60)'));

  const css = readFileSync(
    new URL('../src/styles/surfaces.css', import.meta.url),
    'utf8'
  );
  assert.ok(css.includes('Phase E8: Keep rapid-scroll Team & Achievements card text legible'));
  assert.ok(css.includes('@keyframes e8-content-settle'));
  assert.ok(css.includes('animation: e8-content-settle'));
  assert.equal(css.includes('[data-reveal="pending"].e3-team-card {\n  opacity: 0.28;'), false);

  const atmoSrc = readFileSync(
    new URL('../src/components/layout/AtmosphericBackdrop.tsx', import.meta.url),
    'utf8'
  );
  assert.ok(atmoSrc.includes('data-sig-inview={isSignalInView'));
  assert.ok(atmoSrc.includes("rootMargin: '80px 0px'"));
  // Both root and per-signal observers clean up cleanly
  assert.equal(atmoSrc.split('observer.disconnect()').length - 1, 2);
});
